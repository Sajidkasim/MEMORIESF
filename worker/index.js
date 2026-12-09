/**
 * Memories SF — Private Two-Account Cloudflare Worker
 * Serves Static Assets (public/) + authenticated /api/* backed by D1 + private R2.
 * Zero external dependencies — pure Web Crypto (ES256 Passkeys / WebAuthn + SHA-256 sessions).
 */

const SESSION_COOKIE = "memories_sf_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 90; // 90 days
const CHALLENGE_TTL_MS = 5 * 60 * 1000; // 5 minutes
const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_JSON_BYTES = 256 * 1024;
const MAX_FULL_PHOTO_BYTES = 5 * 1024 * 1024;
const MAX_THUMB_PHOTO_BYTES = 1 * 1024 * 1024;
const VALID_USERS = new Set(["sajid", "flaka"]);
const VALID_SCHEDULE_OWNERS = new Set(["sajid", "flaka", "both"]);
const UK_DATE_FMT = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" });

function ukDayKey(input = new Date()) {
  const d = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(d.getTime())) return "";
  return UK_DATE_FMT.format(d);
}

async function readTodayHearts(env, todayKey = ukDayKey()) {
  const hearts = { sajid: 0, flaka: 0 };
  const hRes = await env.DB.prepare("SELECT user_id, count, updated_at FROM heart_taps").all();
  for (const row of hRes.results ?? []) {
    if ((row.user_id === "sajid" || row.user_id === "flaka") && ukDayKey(row.updated_at) === todayKey) {
      hearts[row.user_id] = Number(row.count) || 0;
    }
  }
  return hearts;
}

function shiftDayKey(dayKey, deltaDays) {
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

async function readHeartStats(env, todayKey = ukDayKey()) {
  const stats = { sajidWins: 0, flakaWins: 0, ties: 0, streakDays: 0, recentDays: [] };
  try {
    const res = await env.DB.prepare(
      "SELECT day_key, sajid, flaka FROM heart_history ORDER BY day_key DESC LIMIT 90"
    ).all();
    const rows = res.results ?? [];
    const activeDays = new Set();
    for (const r of rows) {
      const s = Number(r.sajid) || 0;
      const f = Number(r.flaka) || 0;
      if (s > 0 || f > 0) activeDays.add(r.day_key);
      if (r.day_key < todayKey && (s > 0 || f > 0)) {
        if (s > f) stats.sajidWins += 1;
        else if (f > s) stats.flakaWins += 1;
        else stats.ties += 1;
      }
      if (stats.recentDays.length < 14 && (s > 0 || f > 0)) {
        stats.recentDays.push({ day: r.day_key, sajid: s, flaka: f });
      }
    }
    let cursor = activeDays.has(todayKey) ? todayKey : shiftDayKey(todayKey, -1);
    while (activeDays.has(cursor)) {
      stats.streakDays += 1;
      cursor = shiftDayKey(cursor, -1);
    }
  } catch {
    // heart_history table not migrated yet on a fresh preview DB
  }
  return stats;
}

/* ------------------------------------------------------------------
   Zero-Dependency Web Push (RFC 8291 aes128gcm + RFC 8292 VAPID ES256)
------------------------------------------------------------------ */

function concatBytes(...arrays) {
  let total = 0;
  for (const a of arrays) total += a.length;
  const out = new Uint8Array(total);
  let off = 0;
  for (const a of arrays) {
    out.set(a, off);
    off += a.length;
  }
  return out;
}

async function hmacSha256(keyBytes, dataBytes) {
  const key = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, dataBytes));
}

async function hkdfExpandSingle(prk, info, length) {
  const out = await hmacSha256(prk, concatBytes(info, new Uint8Array([1])));
  return out.slice(0, length);
}

async function encryptWebPushPayload(plaintextStr, p256dhB64, authB64) {
  const uaPublic = base64UrlToBytes(p256dhB64);
  const authSecret = base64UrlToBytes(authB64);
  const ephemeral = await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPublic = new Uint8Array(await crypto.subtle.exportKey("raw", ephemeral.publicKey));
  const uaKey = await crypto.subtle.importKey("raw", uaPublic, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdhSecret = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaKey }, ephemeral.privateKey, 256));

  const enc = new TextEncoder();
  const prkKey = await hmacSha256(authSecret, ecdhSecret);
  const keyInfo = concatBytes(enc.encode("WebPush: info\0"), uaPublic, asPublic);
  const ikm = await hkdfExpandSingle(prkKey, keyInfo, 32);

  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  const prk = await hmacSha256(salt, ikm);
  const cek = await hkdfExpandSingle(prk, enc.encode("Content-Encoding: aes128gcm\0"), 16);
  const nonce = await hkdfExpandSingle(prk, enc.encode("Content-Encoding: nonce\0"), 12);

  const aesKey = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["encrypt"]);
  const padded = concatBytes(enc.encode(plaintextStr), new Uint8Array([2]));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aesKey, padded));

  const rsBuf = new Uint8Array(4);
  new DataView(rsBuf.buffer).setUint32(0, 4096, false);
  const header = concatBytes(salt, rsBuf, new Uint8Array([asPublic.length]), asPublic);
  return concatBytes(header, ciphertext);
}

async function createVapidAuthHeader(endpoint, env) {
  const enc = new TextEncoder();
  const headerB64 = bytesToBase64Url(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const payloadB64 = bytesToBase64Url(enc.encode(JSON.stringify({
    aud: new URL(endpoint).origin,
    exp: Math.floor(Date.now() / 1000) + 12 * 3600,
    sub: "mailto:sajid2k15@gmail.com"
  })));
  const signingInput = `${headerB64}.${payloadB64}`;
  const privJwk = JSON.parse(env.VAPID_PRIVATE_JWK);
  const privKey = await crypto.subtle.importKey(
    "jwk",
    privJwk,
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, privKey, enc.encode(signingInput)));
  const jwt = `${signingInput}.${bytesToBase64Url(sig)}`;
  return `vapid t=${jwt}, k=${env.VAPID_PUBLIC_KEY}`;
}

async function sendWebPushToUser(env, targetUserId, payloadObj) {
  if (!env.VAPID_PUBLIC_KEY || !env.VAPID_PRIVATE_JWK) return { sent: 0 };
  let rows = [];
  try {
    const res = await env.DB.prepare(
      "SELECT endpoint, p256dh, auth FROM push_subscriptions WHERE user_id = ?"
    ).bind(targetUserId).all();
    rows = res.results ?? [];
  } catch {
    return { sent: 0 };
  }
  if (!rows.length) return { sent: 0 };
  const bodyStr = JSON.stringify(payloadObj);
  let sent = 0;
  for (const sub of rows) {
    try {
      const [encrypted, authHeader] = await Promise.all([
        encryptWebPushPayload(bodyStr, sub.p256dh, sub.auth),
        createVapidAuthHeader(sub.endpoint, env)
      ]);
      const res = await fetch(sub.endpoint, {
        method: "POST",
        headers: {
          Authorization: authHeader,
          "Content-Encoding": "aes128gcm",
          "Content-Type": "application/octet-stream",
          TTL: "86400",
          Urgency: "normal"
        },
        body: encrypted
      });
      if (res.status === 404 || res.status === 410) {
        await env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint = ?").bind(sub.endpoint).run();
      } else if (res.ok) {
        sent += 1;
      }
    } catch (err) {
      console.error(JSON.stringify({ event: "push_error", targetUserId, error: String(err) }));
    }
  }
  return { sent };
}

/* ------------------------------------------------------------------
   Encoding, Crypto & Cookie Helpers
------------------------------------------------------------------ */

function bytesToBase64Url(bytes) {
  let binary = "";
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < arr.length; i++) binary += String.fromCharCode(arr[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(input) {
  const padded = String(input).replace(/-/g, "+").replace(/_/g, "/") + "==".slice((2 - String(input).length * 3) & 3);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function randomBase64Url(length = 32) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

async function sha256Bytes(data) {
  const buf = typeof data === "string" ? new TextEncoder().encode(data) : data;
  return new Uint8Array(await crypto.subtle.digest("SHA-256", buf));
}

async function sha256Hex(data) {
  const bytes = await sha256Bytes(data);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function equalBytes(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders
    }
  });
}

function parseCookies(request) {
  const raw = request.headers.get("Cookie") || "";
  const out = {};
  for (const part of raw.split(";")) {
    const idx = part.indexOf("=");
    if (idx < 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) out[key] = decodeURIComponent(val);
  }
  return out;
}

function sessionCookieHeader(token, url, maxAge = SESSION_TTL_SECONDS) {
  const isLocalHttp = url.protocol === "http:" && (url.hostname === "127.0.0.1" || url.hostname === "localhost");
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAge}`
  ];
  if (!isLocalHttp) parts.push("Secure");
  return parts.join("; ");
}

function checkSameOrigin(request, url) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return false;
  const referer = request.headers.get("Referer");
  if (!origin && referer) {
    try {
      if (new URL(referer).origin !== url.origin) return false;
    } catch {
      return false;
    }
  }
  return true;
}

async function readJsonBody(request) {
  const contentLength = Number(request.headers.get("Content-Length") || "0");
  if (contentLength > MAX_JSON_BYTES) throw new ResponseError(413, "Request payload too large");
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES) throw new ResponseError(413, "Request payload too large");
  if (!text) return {};
  try {
    return JSON.parse(text);
  } catch {
    throw new ResponseError(400, "Invalid JSON payload");
  }
}

class ResponseError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/* ------------------------------------------------------------------
   Minimal CBOR Decoder + WebAuthn ES256 (P-256) Verifier
------------------------------------------------------------------ */

function decodeCbor(bytes) {
  let offset = 0;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  function readUint(additional) {
    if (additional < 24) return additional;
    if (additional === 24) return bytes[offset++];
    if (additional === 25) {
      const val = view.getUint16(offset, false);
      offset += 2;
      return val;
    }
    if (additional === 26) {
      const val = view.getUint32(offset, false);
      offset += 4;
      return val;
    }
    throw new Error("Unsupported CBOR integer width");
  }

  function readValue() {
    if (offset >= bytes.length) throw new Error("Unexpected end of CBOR");
    const initial = bytes[offset++];
    const major = initial >> 5;
    const additional = initial & 31;

    if (major === 0) return readUint(additional);
    if (major === 1) return -1 - readUint(additional);
    if (major === 2) {
      const len = readUint(additional);
      const out = bytes.slice(offset, offset + len);
      offset += len;
      return out;
    }
    if (major === 3) {
      const len = readUint(additional);
      const out = new TextDecoder().decode(bytes.slice(offset, offset + len));
      offset += len;
      return out;
    }
    if (major === 4) {
      const len = readUint(additional);
      const arr = [];
      for (let i = 0; i < len; i++) arr.push(readValue());
      return arr;
    }
    if (major === 5) {
      const len = readUint(additional);
      const map = new Map();
      for (let i = 0; i < len; i++) {
        const k = readValue();
        map.set(k, readValue());
      }
      return map;
    }
    if (major === 7) {
      if (additional === 20) return false;
      if (additional === 21) return true;
      if (additional === 22) return null;
    }
    throw new Error(`Unsupported CBOR major type ${major}`);
  }

  return readValue();
}

function parseAuthenticatorData(authData) {
  if (authData.length < 37) throw new ResponseError(400, "Invalid authenticatorData");
  const rpIdHash = authData.slice(0, 32);
  const flags = authData[32];
  const view = new DataView(authData.buffer, authData.byteOffset, authData.byteLength);
  const signCount = view.getUint32(33, false);
  const userPresent = Boolean(flags & 0x01);
  const userVerified = Boolean(flags & 0x04);
  const hasAttestedData = Boolean(flags & 0x40);

  let credentialId = null;
  let coseKey = null;

  if (hasAttestedData) {
    if (authData.length < 55) throw new ResponseError(400, "Truncated attested credential data");
    const credIdLen = view.getUint16(53, false);
    const credEnd = 55 + credIdLen;
    if (authData.length <= credEnd) throw new ResponseError(400, "Truncated credential ID");
    credentialId = authData.slice(55, credEnd);
    coseKey = decodeCbor(authData.slice(credEnd));
  }

  return { rpIdHash, flags, signCount, userPresent, userVerified, credentialId, coseKey };
}

async function extractP256JwkFromRegistration(response) {
  let authDataBytes = null;
  let jwk = null;

  if (response.attestationObject) {
    const att = decodeCbor(base64UrlToBytes(response.attestationObject));
    authDataBytes = att.get("authData");
    const parsed = parseAuthenticatorData(authDataBytes);
    if (parsed.coseKey instanceof Map) {
      const kty = parsed.coseKey.get(1);
      const alg = parsed.coseKey.get(3);
      const crv = parsed.coseKey.get(-1);
      const x = parsed.coseKey.get(-2);
      const y = parsed.coseKey.get(-3);
      if (kty === 2 && alg === -7 && crv === 1 && x instanceof Uint8Array && y instanceof Uint8Array) {
        jwk = { kty: "EC", crv: "P-256", x: bytesToBase64Url(x), y: bytesToBase64Url(y), ext: true };
      }
    }
    if (!jwk && response.publicKey) {
      const key = await crypto.subtle.importKey(
        "spki",
        base64UrlToBytes(response.publicKey),
        { name: "ECDSA", namedCurve: "P-256" },
        true,
        ["verify"]
      );
      jwk = await crypto.subtle.exportKey("jwk", key);
    }
    return { authDataBytes, parsed, jwk };
  }

  throw new ResponseError(400, "Missing attestationObject");
}

function derEcdsaToRaw(der) {
  // Converts ASN.1 DER ECDSA signature into 64-byte IEEE P1363 (r || s) for P-256
  if (der.length === 64) return der;
  if (der[0] !== 0x30) throw new ResponseError(400, "Invalid DER signature");
  let offset = 2;
  if (der[1] & 0x80) offset = 2 + (der[1] & 0x7f);

  const readInt32 = () => {
    if (der[offset++] !== 0x02) throw new ResponseError(400, "Invalid DER integer");
    const len = der[offset++];
    let slice = der.slice(offset, offset + len);
    offset += len;
    while (slice.length > 32 && slice[0] === 0) slice = slice.slice(1);
    if (slice.length > 32) throw new ResponseError(400, "ECDSA scalar too large");
    const padded = new Uint8Array(32);
    padded.set(slice, 32 - slice.length);
    return padded;
  };

  const r = readInt32();
  const s = readInt32();
  const raw = new Uint8Array(64);
  raw.set(r, 0);
  raw.set(s, 32);
  return raw;
}

/* ------------------------------------------------------------------
   Auth & Session Management
------------------------------------------------------------------ */

async function createSession(env, userId, url) {
  const token = randomBase64Url(32);
  const tokenHash = await sha256Hex(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString();
  const nowIso = now.toISOString();
  await env.DB.prepare(
    "INSERT INTO sessions (token_hash, user_id, expires_at, created_at, last_seen_at) VALUES (?, ?, ?, ?, ?)"
  ).bind(tokenHash, userId, expiresAt, nowIso, nowIso).run();
  return sessionCookieHeader(token, url, SESSION_TTL_SECONDS);
}

async function authenticateRequest(request, env) {
  const cookies = parseCookies(request);
  const token = cookies[SESSION_COOKIE];
  if (!token) return null;
  const tokenHash = await sha256Hex(token);
  const row = await env.DB.prepare(
    `SELECT s.token_hash, s.user_id, s.expires_at, u.display_name
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ?`
  ).bind(tokenHash).first();

  if (!row) return null;
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(tokenHash).run();
    return null;
  }
  return {
    tokenHash: row.token_hash,
    id: row.user_id,
    displayName: row.display_name
  };
}

async function requireAuth(request, env) {
  const user = await authenticateRequest(request, env);
  if (!user) throw new ResponseError(401, "Sign in required");
  return user;
}

async function consumeChallenge(env, challengeId, expectedKind) {
  const row = await env.DB.prepare(
    "SELECT id, challenge, user_id, kind, invite_hash, expires_at FROM webauthn_challenges WHERE id = ?"
  ).bind(challengeId).first();
  if (!row) throw new ResponseError(400, "Challenge expired or invalid");
  await env.DB.prepare("DELETE FROM webauthn_challenges WHERE id = ?").bind(challengeId).run();
  if (row.kind !== expectedKind || new Date(row.expires_at).getTime() <= Date.now()) {
    throw new ResponseError(400, "Challenge expired or invalid");
  }
  return row;
}

async function verifyInviteToken(env, token) {
  if (!token || typeof token !== "string") throw new ResponseError(400, "Missing invite token");
  const tokenHash = await sha256Hex(token.trim());
  const row = await env.DB.prepare(
    `SELECT t.token_hash, t.user_id, t.expires_at, t.claimed_at, u.display_name
     FROM invite_tokens t
     JOIN users u ON u.id = t.user_id
     WHERE t.token_hash = ?`
  ).bind(tokenHash).first();
  if (!row || row.claimed_at || new Date(row.expires_at).getTime() <= Date.now()) {
    throw new ResponseError(400, "This invite link has expired or already been used");
  }
  return row;
}

/* ------------------------------------------------------------------
   Memory & Settings Serializers
------------------------------------------------------------------ */

function serializeMemoryRow(row) {
  let photos = [];
  try { photos = JSON.parse(row.photos_json || "[]"); } catch {}
  let captions = {};
  try {
    const parsed = JSON.parse(row.captions_json || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) captions = parsed;
  } catch {}
  const date = row.date_mode === "day"
    ? { mode: "day", value: row.date_value }
    : row.date_mode === "month"
      ? { mode: "month", year: row.date_year, month: row.date_month }
      : row.date_mode === "season"
        ? { mode: "season", year: row.date_year, season: row.date_season }
        : { mode: "year", year: row.date_year };

  const place = row.place_name
    ? (Number.isFinite(row.place_lat) && Number.isFinite(row.place_lng)
        ? { name: row.place_name, lat: row.place_lat, lng: row.place_lng }
        : { name: row.place_name })
    : null;

  const partnerNote = row.partner_note_text
    ? { author: row.partner_note_author || "Flaka", text: row.partner_note_text }
    : null;

  return {
    id: row.id,
    title: row.title,
    story: row.story,
    date,
    author: row.author,
    photos,
    captions,
    place,
    milestone: Boolean(row.milestone),
    partnerNote,
    sample: false,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function validateMemoryPayload(body, id) {
  const title = String(body.title ?? "").trim().slice(0, 100);
  if (!title) throw new ResponseError(400, "Title is required");
  const story = String(body.story ?? "").trim().slice(0, 3000);
  const date = body.date || {};
  const mode = ["day", "month", "season", "year"].includes(date.mode) ? date.mode : "year";

  let dateValue = null;
  let dateYear = Number(date.year);
  let dateMonth = null;
  let dateSeason = null;

  if (mode === "day") {
    const raw = String(date.value || "");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new ResponseError(400, "Invalid date value");
    dateValue = raw;
    dateYear = Number(raw.slice(0, 4));
    dateMonth = Number(raw.slice(5, 7));
  } else if (mode === "month") {
    dateMonth = Math.max(1, Math.min(12, Number(date.month) || 1));
  } else if (mode === "season") {
    dateSeason = ["Spring", "Summer", "Autumn", "Winter"].includes(date.season) ? date.season : "Summer";
  }
  if (!Number.isInteger(dateYear) || dateYear < 1950 || dateYear > 2100) {
    throw new ResponseError(400, "Invalid year");
  }

  const author = ["Sajid", "Flaka", "Sajid & Flaka"].includes(body.author) ? body.author : "Sajid";
  const photos = Array.isArray(body.photos)
    ? body.photos.filter((p) => typeof p === "string" && p.length < 160).slice(0, 6)
    : [];
  const captions = {};
  if (body.captions && typeof body.captions === "object" && !Array.isArray(body.captions)) {
    const allowedRefs = new Set(photos);
    for (const [ref, text] of Object.entries(body.captions)) {
      if (!allowedRefs.has(ref)) continue;
      const clean = String(text || "").trim().slice(0, 180);
      if (clean) captions[ref] = clean;
    }
  }

  const placeName = body.place?.name ? String(body.place.name).trim().slice(0, 100) : null;
  const placeLat = Number.isFinite(body.place?.lat) ? Number(body.place.lat) : null;
  const placeLng = Number.isFinite(body.place?.lng) ? Number(body.place.lng) : null;
  const milestone = body.milestone ? 1 : 0;
  const partnerNoteAuthor = body.partnerNote?.text
    ? (["Sajid", "Flaka"].includes(body.partnerNote.author) ? body.partnerNote.author : "Flaka")
    : null;
  const partnerNoteText = body.partnerNote?.text ? String(body.partnerNote.text).trim().slice(0, 1000) : null;

  return {
    id,
    title,
    story,
    date_mode: mode,
    date_value: dateValue,
    date_year: dateYear,
    date_month: dateMonth,
    date_season: dateSeason,
    author,
    place_name: placeName,
    place_lat: placeLat,
    place_lng: placeLng,
    milestone,
    partner_note_author: partnerNoteAuthor,
    partner_note_text: partnerNoteText,
    photos_json: JSON.stringify(photos),
    captions_json: JSON.stringify(captions)
  };
}

function serializeScheduleBlock(row, viewerId) {
  const isPrivate = Boolean(row.is_private);
  const masked = isPrivate && row.owner !== "both" && row.owner !== viewerId;
  return {
    id: row.id,
    weekStart: row.week_start,
    dayOfWeek: row.day_of_week,
    startMin: row.start_min,
    endMin: row.end_min,
    owner: row.owner,
    title: masked ? "Busy" : row.title,
    isPrivate,
    masked,
    updatedAt: row.updated_at
  };
}

function serializeScheduleTemplate(row, viewerId) {
  let rawBlocks = [];
  try { rawBlocks = JSON.parse(row.blocks_json || "[]"); } catch {}
  const blocks = Array.isArray(rawBlocks)
    ? rawBlocks.map((b) => {
        const isPrivate = Boolean(b.isPrivate);
        const masked = isPrivate && b.owner !== "both" && b.owner !== viewerId;
        return {
          dayOfWeek: Number(b.dayOfWeek) || 0,
          startMin: Number(b.startMin) || 540,
          endMin: Number(b.endMin) || 1020,
          owner: VALID_SCHEDULE_OWNERS.has(b.owner) ? b.owner : row.owner,
          title: masked ? "Busy" : String(b.title || "Busy").slice(0, 80),
          isPrivate,
          masked
        };
      })
    : [];
  return {
    id: row.id,
    name: row.name,
    owner: row.owner,
    blocks,
    updatedAt: row.updated_at
  };
}

function validateScheduleBlock(body, id) {
  const weekStart = String(body.weekStart || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(weekStart)) throw new ResponseError(400, "Invalid week date");
  const dayOfWeek = Number(body.dayOfWeek);
  if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) throw new ResponseError(400, "Invalid day");
  const startMin = Number(body.startMin);
  const endMin = Number(body.endMin);
  if (!Number.isInteger(startMin) || !Number.isInteger(endMin) || startMin < 0 || startMin >= 1440 || endMin > 2880 || endMin <= startMin) {
    throw new ResponseError(400, "Choose a valid start and end time");
  }
  const owner = String(body.owner || "").toLowerCase();
  if (!VALID_SCHEDULE_OWNERS.has(owner)) throw new ResponseError(400, "Invalid schedule owner");
  const title = String(body.title || "").trim().slice(0, 80);
  if (!title) throw new ResponseError(400, "Add a label for this block");
  const isPrivate = owner === "both" ? 0 : (body.isPrivate ? 1 : 0);
  return { id, week_start: weekStart, day_of_week: dayOfWeek, start_min: startMin, end_min: endMin, owner, title, is_private: isPrivate };
}

function validateScheduleTemplate(body, id, forcedOwner = null) {
  const name = String(body.name || "").trim().slice(0, 60);
  if (!name) throw new ResponseError(400, "Give this template a name");
  const owner = forcedOwner ? String(forcedOwner).toLowerCase() : String(body.owner || "").toLowerCase();
  if (!VALID_SCHEDULE_OWNERS.has(owner)) throw new ResponseError(400, "Invalid template scope");
  if (!Array.isArray(body.blocks) || !body.blocks.length) {
    throw new ResponseError(400, "Add at least one block before saving a template");
  }
  const blocks = body.blocks.slice(0, 60).map((b) => {
    const dayOfWeek = Number(b.dayOfWeek);
    const startMin = Number(b.startMin);
    const endMin = Number(b.endMin);
    const bOwner = forcedOwner ? owner : (VALID_SCHEDULE_OWNERS.has(b.owner) ? b.owner : owner);
    const title = String(b.title || "").trim().slice(0, 80);
    if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6 || !Number.isInteger(startMin) || !Number.isInteger(endMin) || startMin < 0 || startMin >= 1440 || endMin > 2880 || endMin <= startMin || !title) {
      throw new ResponseError(400, "Invalid block inside template");
    }
    return {
      dayOfWeek,
      startMin,
      endMin,
      owner: bOwner,
      title,
      isPrivate: bOwner === "both" ? false : Boolean(b.isPrivate)
    };
  });
  return { id, name, owner, blocks_json: JSON.stringify(blocks) };
}

/* ------------------------------------------------------------------
   API Router
------------------------------------------------------------------ */

async function handleApi(request, env, url, ctx) {
  const path = url.pathname;
  const method = request.method;

  if (method !== "GET" && method !== "HEAD" && !checkSameOrigin(request, url)) {
    return json({ error: "Cross-origin request rejected" }, 403);
  }

  // GET /api/auth/me
  if (method === "GET" && path === "/api/auth/me") {
    const user = await authenticateRequest(request, env);
    if (!user) {
      const countRow = await env.DB.prepare("SELECT COUNT(*) AS count FROM passkeys").first();
      return json({
        cloud: true,
        authenticated: false,
        hasPasskeys: (countRow?.count ?? 0) > 0
      });
    }
    const pkCount = await env.DB.prepare("SELECT COUNT(*) AS count FROM passkeys WHERE user_id = ?").bind(user.id).first();
    const allPasskeys = await env.DB.prepare(
      "SELECT u.id, u.display_name, COUNT(p.credential_id) AS passkey_count FROM users u LEFT JOIN passkeys p ON p.user_id = u.id GROUP BY u.id ORDER BY u.id"
    ).all();
    return json({
      cloud: true,
      authenticated: true,
      user: { id: user.id, displayName: user.displayName },
      passkeyCount: pkCount?.count ?? 0,
      members: (allPasskeys.results ?? []).map((r) => ({
        id: r.id,
        displayName: r.display_name,
        hasPasskey: r.passkey_count > 0
      }))
    });
  }

  // POST /api/auth/passcode (simple 1-screen sign-in: pick Sajid/Flaka + anniversary passcode)
  if (method === "POST" && path === "/api/auth/passcode") {
    const body = await readJsonBody(request);
    const userId = String(body.userId || "").toLowerCase();
    if (!VALID_USERS.has(userId)) throw new ResponseError(400, "Choose Sajid or Flaka");

    const settingsRow = await env.DB.prepare("SELECT anniversary FROM vault_settings WHERE id = 1").first();
    const saved = settingsRow?.anniversary || "2013-12-06";
    const [year, month, day] = saved.split("-");
    const expectedCode = `${day}${month}${year}`;
    const rawInput = String(body.passcode || "").trim();
    const digits = rawInput.replace(/[^0-9]/g, "");

    const expectedBytes = await sha256Bytes(expectedCode);
    const inputBytes = await sha256Bytes(rawInput === saved ? expectedCode : digits);
    if (!equalBytes(expectedBytes, inputBytes)) {
      throw new ResponseError(401, "That date didn’t open the vault. Try again.");
    }

    const userRow = await env.DB.prepare("SELECT id, display_name FROM users WHERE id = ?").bind(userId).first();
    const cookie = await createSession(env, userId, url);
    console.log(JSON.stringify({ event: "passcode_login", userId }));
    return json({ ok: true, user: { id: userRow.id, displayName: userRow.display_name } }, 200, { "Set-Cookie": cookie });
  }

  // GET /api/auth/invite?token=...
  if (method === "GET" && path === "/api/auth/invite") {
    const row = await verifyInviteToken(env, url.searchParams.get("token"));
    return json({ valid: true, user: { id: row.user_id, displayName: row.display_name } });
  }

  // POST /api/auth/invite/claim (fallback sign-in for devices without WebAuthn)
  if (method === "POST" && path === "/api/auth/invite/claim") {
    const body = await readJsonBody(request);
    const row = await verifyInviteToken(env, body.token);
    const now = new Date().toISOString();
    const res = await env.DB.prepare(
      "UPDATE invite_tokens SET claimed_at = ? WHERE token_hash = ? AND claimed_at IS NULL"
    ).bind(now, row.token_hash).run();
    if (!res.meta?.changes) throw new ResponseError(400, "Invite already claimed");
    const cookie = await createSession(env, row.user_id, url);
    console.log(JSON.stringify({ event: "invite_claimed", userId: row.user_id, passkey: false }));
    return json({ ok: true, user: { id: row.user_id, displayName: row.display_name } }, 200, { "Set-Cookie": cookie });
  }

  // POST /api/auth/invite/create (authenticated member creates a 1-time link for partner or new device)
  if (method === "POST" && path === "/api/auth/invite/create") {
    const actor = await requireAuth(request, env);
    const body = await readJsonBody(request);
    const targetUserId = String(body.userId || "").toLowerCase();
    if (!VALID_USERS.has(targetUserId)) throw new ResponseError(400, "Choose sajid or flaka");
    const token = randomBase64Url(24);
    const tokenHash = await sha256Hex(token);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + INVITE_TTL_MS).toISOString();
    await env.DB.prepare(
      "INSERT INTO invite_tokens (token_hash, user_id, created_by, expires_at, created_at) VALUES (?, ?, ?, ?, ?)"
    ).bind(tokenHash, targetUserId, actor.id, expiresAt, now.toISOString()).run();
    const inviteUrl = `${url.origin}/?invite=${encodeURIComponent(token)}`;
    console.log(JSON.stringify({ event: "invite_created", by: actor.id, forUser: targetUserId }));
    return json({ ok: true, userId: targetUserId, url: inviteUrl, expiresAt });
  }

  // POST /api/auth/passkey/register/options
  if (method === "POST" && path === "/api/auth/passkey/register/options") {
    const body = await readJsonBody(request);
    let user = await authenticateRequest(request, env);
    let inviteHash = null;
    if (!user) {
      const invite = await verifyInviteToken(env, body.inviteToken);
      user = { id: invite.user_id, displayName: invite.display_name };
      inviteHash = invite.token_hash;
    }

    const existing = await env.DB.prepare("SELECT credential_id FROM passkeys WHERE user_id = ?").bind(user.id).all();
    const challengeId = randomBase64Url(16);
    const challenge = randomBase64Url(32);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + CHALLENGE_TTL_MS).toISOString();

    await env.DB.prepare(
      "INSERT INTO webauthn_challenges (id, challenge, user_id, kind, invite_hash, expires_at, created_at) VALUES (?, ?, ?, 'register', ?, ?, ?)"
    ).bind(challengeId, challenge, user.id, inviteHash, expiresAt, now.toISOString()).run();

    return json({
      challengeId,
      options: {
        challenge,
        rp: { name: "Our Days", id: url.hostname },
        user: {
          id: bytesToBase64Url(new TextEncoder().encode(`memories-sf:${user.id}`)),
          name: `${user.id}@memories-sf`,
          displayName: user.displayName
        },
        pubKeyCredParams: [{ type: "public-key", alg: -7 }],
        timeout: 60000,
        attestation: "none",
        authenticatorSelection: {
          residentKey: "required",
          requireResidentKey: true,
          userVerification: "required"
        },
        excludeCredentials: (existing.results ?? []).map((r) => ({ id: r.credential_id, type: "public-key" }))
      }
    });
  }

  // POST /api/auth/passkey/register/verify
  if (method === "POST" && path === "/api/auth/passkey/register/verify") {
    const body = await readJsonBody(request);
    const ch = await consumeChallenge(env, body.challengeId, "register");
    const cred = body.credential;
    if (!cred?.id || !cred?.response?.clientDataJSON) throw new ResponseError(400, "Invalid passkey credential");

    const clientData = JSON.parse(new TextDecoder().decode(base64UrlToBytes(cred.response.clientDataJSON)));
    if (clientData.type !== "webauthn.create" || clientData.challenge !== ch.challenge || clientData.origin !== url.origin) {
      throw new ResponseError(400, "Passkey registration check failed");
    }

    const { parsed, jwk } = await extractP256JwkFromRegistration(cred.response);
    const expectedRpHash = await sha256Bytes(url.hostname);
    if (!equalBytes(parsed.rpIdHash, expectedRpHash) || !parsed.userPresent) {
      throw new ResponseError(400, "Passkey RP ID verification failed");
    }
    if (!jwk) throw new ResponseError(400, "Unsupported passkey algorithm (ES256 P-256 required)");

    const now = new Date().toISOString();
    if (ch.invite_hash) {
      const claim = await env.DB.prepare(
        "UPDATE invite_tokens SET claimed_at = ? WHERE token_hash = ? AND claimed_at IS NULL"
      ).bind(now, ch.invite_hash).run();
      if (!claim.meta?.changes) throw new ResponseError(400, "Invite already claimed");
    } else {
      const signedIn = await requireAuth(request, env);
      if (signedIn.id !== ch.user_id) throw new ResponseError(403, "Account mismatch");
    }

    const deviceLabel = String(body.deviceLabel || "iPhone / Device").slice(0, 60);
    await env.DB.prepare(
      `INSERT OR REPLACE INTO passkeys (credential_id, user_id, public_key_jwk, counter, device_label, created_at, last_used_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).bind(cred.id, ch.user_id, JSON.stringify(jwk), parsed.signCount, deviceLabel, now, now).run();

    const userRow = await env.DB.prepare("SELECT id, display_name FROM users WHERE id = ?").bind(ch.user_id).first();
    const cookie = await createSession(env, ch.user_id, url);
    console.log(JSON.stringify({ event: "passkey_registered", userId: ch.user_id }));
    return json({ ok: true, user: { id: userRow.id, displayName: userRow.display_name } }, 200, { "Set-Cookie": cookie });
  }

  // POST /api/auth/passkey/login/options
  if (method === "POST" && path === "/api/auth/passkey/login/options") {
    const challengeId = randomBase64Url(16);
    const challenge = randomBase64Url(32);
    const now = new Date();
    const expiresAt = new Date(now.getTime() + CHALLENGE_TTL_MS).toISOString();
    await env.DB.prepare(
      "INSERT INTO webauthn_challenges (id, challenge, user_id, kind, expires_at, created_at) VALUES (?, ?, NULL, 'authenticate', ?, ?)"
    ).bind(challengeId, challenge, expiresAt, now.toISOString()).run();

    return json({
      challengeId,
      options: {
        challenge,
        rpId: url.hostname,
        timeout: 60000,
        userVerification: "required"
      }
    });
  }

  // POST /api/auth/passkey/login/verify
  if (method === "POST" && path === "/api/auth/passkey/login/verify") {
    const body = await readJsonBody(request);
    const ch = await consumeChallenge(env, body.challengeId, "authenticate");
    const cred = body.credential;
    if (!cred?.id || !cred?.response?.clientDataJSON || !cred?.response?.authenticatorData || !cred?.response?.signature) {
      throw new ResponseError(400, "Invalid passkey assertion");
    }

    const pk = await env.DB.prepare(
      `SELECT p.credential_id, p.user_id, p.public_key_jwk, p.counter, u.display_name
       FROM passkeys p
       JOIN users u ON u.id = p.user_id
       WHERE p.credential_id = ?`
    ).bind(cred.id).first();
    if (!pk) throw new ResponseError(401, "Passkey not recognised");

    const clientDataBytes = base64UrlToBytes(cred.response.clientDataJSON);
    const clientData = JSON.parse(new TextDecoder().decode(clientDataBytes));
    if (clientData.type !== "webauthn.get" || clientData.challenge !== ch.challenge || clientData.origin !== url.origin) {
      throw new ResponseError(401, "Passkey challenge mismatch");
    }

    const authDataBytes = base64UrlToBytes(cred.response.authenticatorData);
    const parsed = parseAuthenticatorData(authDataBytes);
    const expectedRpHash = await sha256Bytes(url.hostname);
    if (!equalBytes(parsed.rpIdHash, expectedRpHash) || !parsed.userPresent) {
      throw new ResponseError(401, "Passkey RP verification failed");
    }
    if (parsed.signCount > 0 && pk.counter > 0 && parsed.signCount <= pk.counter) {
      throw new ResponseError(401, "Passkey counter check failed");
    }

    const clientDataHash = await sha256Bytes(clientDataBytes);
    const signedPayload = new Uint8Array(authDataBytes.length + clientDataHash.length);
    signedPayload.set(authDataBytes, 0);
    signedPayload.set(clientDataHash, authDataBytes.length);

    const key = await crypto.subtle.importKey(
      "jwk",
      JSON.parse(pk.public_key_jwk),
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"]
    );
    const rawSig = derEcdsaToRaw(base64UrlToBytes(cred.response.signature));
    const valid = await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, key, rawSig, signedPayload);
    if (!valid) throw new ResponseError(401, "Passkey signature invalid");

    const now = new Date().toISOString();
    await env.DB.prepare("UPDATE passkeys SET counter = ?, last_used_at = ? WHERE credential_id = ?")
      .bind(parsed.signCount, now, pk.credential_id).run();

    const cookie = await createSession(env, pk.user_id, url);
    console.log(JSON.stringify({ event: "passkey_login", userId: pk.user_id }));
    return json({ ok: true, user: { id: pk.user_id, displayName: pk.display_name } }, 200, { "Set-Cookie": cookie });
  }

  // POST /api/auth/logout
  if (method === "POST" && path === "/api/auth/logout") {
    const user = await authenticateRequest(request, env);
    if (user) {
      await env.DB.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(user.tokenHash).run();
    }
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookieHeader("", url, 0) });
  }

  /* ------------------------------------------------------------------
     Authenticated Vault & Private Photo Routes
  ------------------------------------------------------------------ */

  const user = await requireAuth(request, env);

  // GET /api/sync?since=...
  if (method === "GET" && path === "/api/sync") {
    const since = url.searchParams.get("since");
    const serverTime = new Date().toISOString();
    const settingsRow = await env.DB.prepare(
      "SELECT anniversary, cover_photo_id, lock_enabled, personalised, updated_at FROM vault_settings WHERE id = 1"
    ).first();

    let rows;
    if (since) {
      const res = await env.DB.prepare("SELECT * FROM memories WHERE updated_at > ? ORDER BY updated_at ASC").bind(since).all();
      rows = res.results ?? [];
    } else {
      const res = await env.DB.prepare("SELECT * FROM memories WHERE deleted_at IS NULL").all();
      rows = res.results ?? [];
    }

    const memories = [];
    const deletedIds = [];
    for (const row of rows) {
      if (row.deleted_at) deletedIds.push(row.id);
      else memories.push(serializeMemoryRow(row));
    }

    let blockRows = [];
    let templateRows = [];
    try {
      if (since) {
        const [bRes, tRes] = await Promise.all([
          env.DB.prepare("SELECT * FROM schedule_blocks WHERE updated_at > ? ORDER BY updated_at ASC").bind(since).all(),
          env.DB.prepare("SELECT * FROM schedule_templates WHERE owner = ? AND updated_at > ? ORDER BY updated_at ASC").bind(user.id, since).all()
        ]);
        blockRows = bRes.results ?? [];
        templateRows = tRes.results ?? [];
      } else {
        const [bRes, tRes] = await Promise.all([
          env.DB.prepare("SELECT * FROM schedule_blocks WHERE deleted_at IS NULL").all(),
          env.DB.prepare("SELECT * FROM schedule_templates WHERE owner = ? AND deleted_at IS NULL ORDER BY updated_at DESC").bind(user.id).all()
        ]);
        blockRows = bRes.results ?? [];
        templateRows = tRes.results ?? [];
      }
    } catch {
      // Schedule tables not migrated yet on a fresh preview DB
    }

    const scheduleBlocks = [];
    const deletedScheduleBlockIds = [];
    for (const row of blockRows) {
      if (row.deleted_at) deletedScheduleBlockIds.push(row.id);
      else scheduleBlocks.push(serializeScheduleBlock(row, user.id));
    }

    const scheduleTemplates = [];
    const deletedScheduleTemplateIds = [];
    for (const row of templateRows) {
      if (row.deleted_at) deletedScheduleTemplateIds.push(row.id);
      else scheduleTemplates.push(serializeScheduleTemplate(row, user.id));
    }

    const heartsDay = ukDayKey();
    let hearts = { sajid: 0, flaka: 0 };
    try {
      hearts = await readTodayHearts(env, heartsDay);
    } catch {
      // heart_taps table not migrated yet on a fresh preview DB
    }
    const heartStats = await readHeartStats(env, heartsDay);

    return json({
      serverTime,
      incremental: Boolean(since),
      user: { id: user.id, displayName: user.displayName },
      settings: settingsRow
        ? {
            anniversary: settingsRow.anniversary,
            coverPhoto: settingsRow.cover_photo_id,
            lockEnabled: Boolean(settingsRow.lock_enabled),
            personalised: Boolean(settingsRow.personalised),
            updatedAt: settingsRow.updated_at
          }
        : null,
      memories,
      deletedIds,
      scheduleBlocks,
      deletedScheduleBlockIds,
      scheduleTemplates,
      deletedScheduleTemplateIds,
      hearts,
      heartsDay,
      heartStats
    });
  }

  // POST /api/hearts (increment authenticated user's daily tap-heart count; resets at UK midnight)
  if (method === "POST" && path === "/api/hearts") {
    const body = await readJsonBody(request);
    const delta = Math.max(1, Math.min(100, Math.floor(Number(body.delta) || 1)));
    const nowDate = new Date();
    const now = nowDate.toISOString();
    const todayKey = ukDayKey(nowDate);
    const before = await readTodayHearts(env, todayKey);
    const partnerId = user.id === "sajid" ? "flaka" : "sajid";
    const myBefore = before[user.id] || 0;
    const partnerBefore = before[partnerId] || 0;

    const existing = await env.DB.prepare("SELECT count, updated_at FROM heart_taps WHERE user_id = ?").bind(user.id).first();
    const sameDay = existing && ukDayKey(existing.updated_at) === todayKey;
    const nextCount = sameDay ? (Number(existing.count) || 0) + delta : delta;
    await env.DB.prepare(
      `INSERT INTO heart_taps (user_id, count, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(user_id) DO UPDATE SET count = excluded.count, updated_at = excluded.updated_at`
    ).bind(user.id, nextCount, now).run();
    const hearts = await readTodayHearts(env, todayKey);

    try {
      await env.DB.prepare(
        `INSERT INTO heart_history (day_key, sajid, flaka, updated_at) VALUES (?, ?, ?, ?)
         ON CONFLICT(day_key) DO UPDATE SET sajid = excluded.sajid, flaka = excluded.flaka, updated_at = excluded.updated_at`
      ).bind(todayKey, hearts.sajid, hearts.flaka, now).run();
    } catch {}

    // Notify partner if this tap just overtook their daily lead
    if (partnerBefore > 0 && myBefore <= partnerBefore && nextCount > partnerBefore && ctx?.waitUntil) {
      ctx.waitUntil(sendWebPushToUser(env, partnerId, {
        title: `${user.displayName} just took the lead!`,
        body: `Today’s hearts: Sajid ${hearts.sajid} – ${hearts.flaka} Flaka`,
        url: "./",
        tag: `heart-lead-${todayKey}`
      }));
    }

    const heartStats = await readHeartStats(env, todayKey);
    return json({ ok: true, hearts, heartsDay: todayKey, heartStats });
  }

  // GET /api/push/config
  if (method === "GET" && path === "/api/push/config") {
    const enabled = Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_JWK);
    let subscribedCount = 0;
    try {
      const row = await env.DB.prepare("SELECT COUNT(*) AS count FROM push_subscriptions WHERE user_id = ?").bind(user.id).first();
      subscribedCount = Number(row?.count) || 0;
    } catch {}
    return json({ enabled, publicKey: enabled ? env.VAPID_PUBLIC_KEY : null, subscribedCount });
  }

  // POST /api/push/subscribe
  if (method === "POST" && path === "/api/push/subscribe") {
    const body = await readJsonBody(request);
    const endpoint = String(body.endpoint || "").trim();
    const p256dh = String(body.keys?.p256dh || "").trim();
    const auth = String(body.keys?.auth || "").trim();
    if (!endpoint.startsWith("https://") || !p256dh || !auth) {
      throw new ResponseError(400, "Invalid push subscription");
    }
    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO push_subscriptions (endpoint, user_id, p256dh, auth, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(endpoint) DO UPDATE SET user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, updated_at = excluded.updated_at`
    ).bind(endpoint, user.id, p256dh, auth, now, now).run();
    return json({ ok: true });
  }

  // POST /api/push/unsubscribe
  if (method === "POST" && path === "/api/push/unsubscribe") {
    const body = await readJsonBody(request);
    const endpoint = String(body.endpoint || "").trim();
    if (endpoint) {
      await env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint = ? AND user_id = ?").bind(endpoint, user.id).run();
    } else {
      await env.DB.prepare("DELETE FROM push_subscriptions WHERE user_id = ?").bind(user.id).run();
    }
    return json({ ok: true });
  }

  // POST /api/push/test
  if (method === "POST" && path === "/api/push/test") {
    const res = await sendWebPushToUser(env, user.id, {
      title: "Our Days",
      body: `Notifications are active on ${user.displayName}’s device.`,
      url: "./",
      tag: "our-days-test"
    });
    return json({ ok: true, sent: res.sent });
  }

  // POST /api/schedule/blocks/bulk-delete
  if (method === "POST" && path === "/api/schedule/blocks/bulk-delete") {
    const body = await readJsonBody(request);
    const rawIds = Array.isArray(body.ids) ? body.ids : [];
    const ids = [...new Set(rawIds.map((v) => String(v || "")).filter((v) => /^[a-zA-Z0-9_-]{3,80}$/.test(v)))].slice(0, 100);
    if (!ids.length) throw new ResponseError(400, "Select at least one block to delete");

    const placeholders = ids.map(() => "?").join(", ");
    const existingRes = await env.DB.prepare(
      `SELECT id, owner, is_private FROM schedule_blocks WHERE id IN (${placeholders}) AND deleted_at IS NULL`
    ).bind(...ids).all();
    const blocked = new Set();
    for (const row of existingRes.results ?? []) {
      if (row.is_private && row.owner !== "both" && row.owner !== user.id) {
        blocked.add(row.id);
      }
    }
    const allowedIds = ids.filter((id) => !blocked.has(id));
    if (!allowedIds.length) throw new ResponseError(403, "Only the owner can delete private blocks");

    const now = new Date().toISOString();
    const statements = allowedIds.map((id) =>
      env.DB.prepare("UPDATE schedule_blocks SET deleted_at = ?, updated_by = ?, updated_at = ? WHERE id = ?")
        .bind(now, user.id, now, id)
    );
    await env.DB.batch(statements);
    return json({ ok: true, deletedIds: allowedIds, skippedIds: [...blocked], deletedAt: now });
  }

  // PUT /api/schedule/blocks/:id
  const schedBlockMatch = path.match(/^\/api\/schedule\/blocks\/([a-zA-Z0-9_-]{3,80})$/);
  if (schedBlockMatch && method === "PUT") {
    const id = schedBlockMatch[1];
    const existing = await env.DB.prepare("SELECT owner, is_private FROM schedule_blocks WHERE id = ? AND deleted_at IS NULL").bind(id).first();
    if (existing && existing.is_private && existing.owner !== "both" && existing.owner !== user.id) {
      throw new ResponseError(403, "Only the owner can edit a private block");
    }
    const body = await readJsonBody(request);
    const data = validateScheduleBlock(body, id);
    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO schedule_blocks (
         id, week_start, day_of_week, start_min, end_min, owner, title, is_private, updated_by, updated_at, deleted_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(id) DO UPDATE SET
         week_start = excluded.week_start,
         day_of_week = excluded.day_of_week,
         start_min = excluded.start_min,
         end_min = excluded.end_min,
         owner = excluded.owner,
         title = excluded.title,
         is_private = excluded.is_private,
         updated_by = excluded.updated_by,
         updated_at = excluded.updated_at,
         deleted_at = NULL`
    ).bind(
      data.id, data.week_start, data.day_of_week, data.start_min, data.end_min,
      data.owner, data.title, data.is_private, user.id, now
    ).run();
    const saved = await env.DB.prepare("SELECT * FROM schedule_blocks WHERE id = ?").bind(id).first();
    return json({ ok: true, block: serializeScheduleBlock(saved, user.id) });
  }

  // DELETE /api/schedule/blocks/:id
  if (schedBlockMatch && method === "DELETE") {
    const id = schedBlockMatch[1];
    const existing = await env.DB.prepare("SELECT owner, is_private FROM schedule_blocks WHERE id = ? AND deleted_at IS NULL").bind(id).first();
    if (existing && existing.is_private && existing.owner !== "both" && existing.owner !== user.id) {
      throw new ResponseError(403, "Only the owner can delete a private block");
    }
    const now = new Date().toISOString();
    await env.DB.prepare("UPDATE schedule_blocks SET deleted_at = ?, updated_by = ?, updated_at = ? WHERE id = ?")
      .bind(now, user.id, now, id).run();
    return json({ ok: true, id, deletedAt: now });
  }

  // PUT /api/schedule/templates/:id (personal to signed-in user)
  const schedTplMatch = path.match(/^\/api\/schedule\/templates\/([a-zA-Z0-9_-]{3,80})$/);
  if (schedTplMatch && method === "PUT") {
    const id = schedTplMatch[1];
    const existing = await env.DB.prepare("SELECT owner FROM schedule_templates WHERE id = ?").bind(id).first();
    if (existing && existing.owner !== user.id) {
      throw new ResponseError(403, "You can only edit your own templates");
    }
    const body = await readJsonBody(request);
    const data = validateScheduleTemplate(body, id, user.id);
    const now = new Date().toISOString();
    await env.DB.prepare(
      `INSERT INTO schedule_templates (id, name, owner, blocks_json, updated_by, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, NULL)
       ON CONFLICT(id) DO UPDATE SET
         name = excluded.name,
         owner = excluded.owner,
         blocks_json = excluded.blocks_json,
         updated_by = excluded.updated_by,
         updated_at = excluded.updated_at,
         deleted_at = NULL`
    ).bind(data.id, data.name, data.owner, data.blocks_json, user.id, now).run();
    const saved = await env.DB.prepare("SELECT * FROM schedule_templates WHERE id = ? AND owner = ?").bind(id, user.id).first();
    return json({ ok: true, template: serializeScheduleTemplate(saved, user.id) });
  }

  // DELETE /api/schedule/templates/:id (only own templates)
  if (schedTplMatch && method === "DELETE") {
    const id = schedTplMatch[1];
    const now = new Date().toISOString();
    await env.DB.prepare("UPDATE schedule_templates SET deleted_at = ?, updated_by = ?, updated_at = ? WHERE id = ? AND owner = ?")
      .bind(now, user.id, now, id, user.id).run();
    return json({ ok: true, id, deletedAt: now });
  }

  // POST /api/schedule/templates/:id/apply (only own templates; stacks onto existing shifts without wiping them)
  const schedTplApplyMatch = path.match(/^\/api\/schedule\/templates\/([a-zA-Z0-9_-]{3,80})\/apply$/);
  if (schedTplApplyMatch && method === "POST") {
    const id = schedTplApplyMatch[1];
    const body = await readJsonBody(request);
    const rawWeeks = Array.isArray(body.weekStarts) && body.weekStarts.length
      ? body.weekStarts
      : (body.weekStart ? [body.weekStart] : []);
    const weekStarts = [...new Set(rawWeeks.map((w) => String(w || "")).filter((w) => /^\d{4}-\d{2}-\d{2}$/.test(w)))].slice(0, 8);
    if (!weekStarts.length) throw new ResponseError(400, "Invalid week date");
    const tpl = await env.DB.prepare("SELECT * FROM schedule_templates WHERE id = ? AND owner = ? AND deleted_at IS NULL").bind(id, user.id).first();
    if (!tpl) throw new ResponseError(404, "Template not found");

    let tplBlocks = [];
    try { tplBlocks = JSON.parse(tpl.blocks_json || "[]"); } catch {}

    const placeholders = weekStarts.map(() => "?").join(", ");
    const existingRes = await env.DB.prepare(
      `SELECT week_start, day_of_week, start_min, end_min, title FROM schedule_blocks
       WHERE week_start IN (${placeholders}) AND owner = ? AND deleted_at IS NULL`
    ).bind(...weekStarts, user.id).all();
    const existingKeys = new Set(
      (existingRes.results ?? []).map((r) => `${r.week_start}|${r.day_of_week}|${r.start_min}|${r.end_min}|${String(r.title || "").trim().toLowerCase()}`)
    );

    const now = new Date().toISOString();
    const statements = [];
    for (const weekStart of weekStarts) {
      for (const b of tplBlocks) {
        const sig = `${weekStart}|${b.dayOfWeek}|${b.startMin}|${b.endMin}|${String(b.title || "").trim().toLowerCase()}`;
        if (existingKeys.has(sig)) continue;
        existingKeys.add(sig);
        const bId = `blk_${randomBase64Url(9)}`;
        statements.push(
          env.DB.prepare(
            `INSERT INTO schedule_blocks (
               id, week_start, day_of_week, start_min, end_min, owner, title, is_private, updated_by, updated_at, deleted_at
             ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`
          ).bind(bId, weekStart, b.dayOfWeek, b.startMin, b.endMin, user.id, b.title, b.isPrivate ? 1 : 0, user.id, now)
        );
      }
    }
    if (statements.length) await env.DB.batch(statements);

    const fresh = await env.DB.prepare(
      `SELECT * FROM schedule_blocks WHERE week_start IN (${placeholders}) AND deleted_at IS NULL`
    ).bind(...weekStarts).all();
    return json({
      ok: true,
      addedCount: statements.length,
      weekStart: weekStarts[0],
      weekStarts,
      blocks: (fresh.results ?? []).map((r) => serializeScheduleBlock(r, user.id))
    });
  }

  // GET /api/memories/trash (30-day recently deleted memories)
  if (method === "GET" && path === "/api/memories/trash") {
    const cutoff = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const res = await env.DB.prepare(
      "SELECT * FROM memories WHERE deleted_at IS NOT NULL AND deleted_at >= ? ORDER BY deleted_at DESC LIMIT 50"
    ).bind(cutoff).all();
    const nowMs = Date.now();
    const items = (res.results ?? []).map((row) => {
      const delMs = new Date(row.deleted_at).getTime();
      const daysLeft = Math.max(1, Math.ceil((delMs + 30 * 24 * 60 * 60 * 1000 - nowMs) / (24 * 60 * 60 * 1000)));
      return { ...serializeMemoryRow(row), deletedAt: row.deleted_at, daysLeft };
    });
    return json({ ok: true, items });
  }

  // POST /api/memories/:id/restore
  const restoreMatch = path.match(/^\/api\/memories\/([a-zA-Z0-9_-]{3,80})\/restore$/);
  if (restoreMatch && method === "POST") {
    const id = restoreMatch[1];
    const now = new Date().toISOString();
    const res = await env.DB.prepare(
      "UPDATE memories SET deleted_at = NULL, updated_at = ? WHERE id = ? AND deleted_at IS NOT NULL"
    ).bind(now, id).run();
    if (!res.meta?.changes) throw new ResponseError(404, "Deleted memory not found");
    const restored = await env.DB.prepare("SELECT * FROM memories WHERE id = ?").bind(id).first();
    return json({ ok: true, memory: serializeMemoryRow(restored) });
  }

  // PUT /api/memories/:id
  const memoryMatch = path.match(/^\/api\/memories\/([a-zA-Z0-9_-]{3,80})$/);
  if (memoryMatch && method === "PUT") {
    const id = memoryMatch[1];
    const body = await readJsonBody(request);
    const data = validateMemoryPayload(body, id);
    const now = new Date().toISOString();
    const existingRow = await env.DB.prepare("SELECT id, deleted_at FROM memories WHERE id = ?").bind(id).first();
    const isBrandNew = !existingRow || Boolean(existingRow.deleted_at);

    await env.DB.prepare(
      `INSERT INTO memories (
         id, title, story, date_mode, date_value, date_year, date_month, date_season,
         author, place_name, place_lat, place_lng, milestone,
         partner_note_author, partner_note_text, photos_json, captions_json, deleted_at, created_at, updated_at
       ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)
       ON CONFLICT(id) DO UPDATE SET
         title = excluded.title,
         story = excluded.story,
         date_mode = excluded.date_mode,
         date_value = excluded.date_value,
         date_year = excluded.date_year,
         date_month = excluded.date_month,
         date_season = excluded.date_season,
         author = excluded.author,
         place_name = excluded.place_name,
         place_lat = excluded.place_lat,
         place_lng = excluded.place_lng,
         milestone = excluded.milestone,
         partner_note_author = COALESCE(excluded.partner_note_author, memories.partner_note_author),
         partner_note_text = COALESCE(excluded.partner_note_text, memories.partner_note_text),
         photos_json = excluded.photos_json,
         captions_json = excluded.captions_json,
         deleted_at = NULL,
         updated_at = excluded.updated_at`
    ).bind(
      data.id, data.title, data.story, data.date_mode, data.date_value, data.date_year,
      data.date_month, data.date_season, data.author, data.place_name, data.place_lat,
      data.place_lng, data.milestone, data.partner_note_author, data.partner_note_text,
      data.photos_json, data.captions_json, now, now
    ).run();

    const saved = await env.DB.prepare("SELECT * FROM memories WHERE id = ?").bind(id).first();
    if (isBrandNew && ctx?.waitUntil) {
      const partnerId = user.id === "sajid" ? "flaka" : "sajid";
      ctx.waitUntil(sendWebPushToUser(env, partnerId, {
        title: `${user.displayName} added a new memory`,
        body: data.title,
        url: "./#memories",
        memoryId: id,
        tag: `memory-${id}`
      }));
    }
    return json({ ok: true, memory: serializeMemoryRow(saved) });
  }

  // DELETE /api/memories/:id
  if (memoryMatch && method === "DELETE") {
    const id = memoryMatch[1];
    const now = new Date().toISOString();
    await env.DB.prepare("UPDATE memories SET deleted_at = ?, updated_at = ? WHERE id = ?").bind(now, now, id).run();
    return json({ ok: true, id, deletedAt: now });
  }

  // PATCH /api/memories/:id/partner-note
  const noteMatch = path.match(/^\/api\/memories\/([a-zA-Z0-9_-]{3,80})\/partner-note$/);
  if (noteMatch && method === "PATCH") {
    const id = noteMatch[1];
    const body = await readJsonBody(request);
    const text = body.text ? String(body.text).trim().slice(0, 1000) : null;
    const author = text ? (["Sajid", "Flaka"].includes(body.author) ? body.author : user.displayName) : null;
    const now = new Date().toISOString();
    const memRow = await env.DB.prepare("SELECT title FROM memories WHERE id = ? AND deleted_at IS NULL").bind(id).first();
    if (!memRow) throw new ResponseError(404, "Memory not found");
    await env.DB.prepare(
      "UPDATE memories SET partner_note_author = ?, partner_note_text = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL"
    ).bind(author, text, now, id).run();
    if (text && ctx?.waitUntil) {
      const partnerId = user.id === "sajid" ? "flaka" : "sajid";
      ctx.waitUntil(sendWebPushToUser(env, partnerId, {
        title: `${author} left a note`,
        body: `On “${memRow.title}”: ${text.slice(0, 90)}`,
        url: "./#memories",
        memoryId: id,
        tag: `note-${id}`
      }));
    }
    return json({ ok: true, id, partnerNote: text ? { author, text } : null, updatedAt: now });
  }

  // GET /api/faith/daily?surah=2&ayah=286 (authenticated IndoPak + English + Translit + Audio via D1 cache)
  if (method === "GET" && path === "/api/faith/daily") {
    const surah = Number(url.searchParams.get("surah"));
    const ayah = Number(url.searchParams.get("ayah"));
    if (!Number.isInteger(surah) || surah < 1 || surah > 114 || !Number.isInteger(ayah) || ayah < 1 || ayah > 286) {
      throw new ResponseError(400, "Invalid surah or ayah reference");
    }
    const dayKey = ukDayKey();
    const cacheKey = `indopak:${dayKey}:${surah}:${ayah}`;

    try {
      const cached = await env.DB.prepare(
        "SELECT payload_json FROM faith_daily_cache WHERE cache_key = ?"
      ).bind(cacheKey).first();
      if (cached?.payload_json) {
        const parsed = JSON.parse(cached.payload_json);
        return json({ ...parsed, dayKey, cached: true });
      }
    } catch {
      // faith_daily_cache table may not be migrated yet; proceed to live fetch
    }

    const upstreamUrl = `https://api.alquran.cloud/v1/ayah/${surah}:${ayah}/editions/quran-uthmani,en.sahih,en.transliteration,ar.alafasy`;
    const indoPakUrl = `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranindopak/${surah}/${ayah}.json`;
    let upstreamRes;
    let indoPakRes = null;
    try {
      [upstreamRes, indoPakRes] = await Promise.all([
        fetch(upstreamUrl, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) }),
        fetch(indoPakUrl, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(6000) }).catch(() => null)
      ]);
    } catch {
      throw new ResponseError(502, "Could not load today’s ayah right now.");
    }
    if (!upstreamRes.ok) {
      throw new ResponseError(502, "Could not load today’s ayah right now.");
    }
    const upstreamJson = await upstreamRes.json().catch(() => null);
    const indoPakJson = indoPakRes?.ok ? await indoPakRes.json().catch(() => null) : null;
    const editions = Array.isArray(upstreamJson?.data) ? upstreamJson.data : [];
    const arabicEd = editions.find((e) => e?.edition?.identifier === "quran-uthmani");
    const englishEd = editions.find((e) => e?.edition?.identifier === "en.sahih");
    const translitEd = editions.find((e) => e?.edition?.identifier === "en.transliteration");
    const audioEd = editions.find((e) => e?.edition?.identifier === "ar.alafasy");
    const arabicText = indoPakJson?.text || arabicEd?.text || "";
    if (!arabicText || !englishEd?.text) {
      throw new ResponseError(502, "Could not load today’s ayah right now.");
    }

    const payload = {
      surahNumber: Number(arabicEd?.surah?.number) || surah,
      ayahNumber: Number(arabicEd?.numberInSurah) || ayah,
      surahNameArabic: arabicEd?.surah?.name || "",
      surahNameEnglish: arabicEd?.surah?.englishName || englishEd.surah?.englishName || `Surah ${surah}`,
      surahNameMeaning: arabicEd?.surah?.englishNameTranslation || "",
      arabic: arabicText,
      translation: englishEd.text,
      transliteration: translitEd?.text || "",
      audioUrl: audioEd?.audio || "",
      dayKey
    };

    try {
      await env.DB.prepare(
        `INSERT INTO faith_daily_cache (cache_key, day_key, surah, ayah, payload_json, fetched_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(cache_key) DO UPDATE SET payload_json = excluded.payload_json, fetched_at = excluded.fetched_at`
      ).bind(cacheKey, dayKey, surah, ayah, JSON.stringify(payload), new Date().toISOString()).run();
    } catch {
      // Non-fatal if migration hasn't run yet
    }

    return json({ ...payload, dayKey, cached: false });
  }

  // GET /api/faith/surah?surah=1 (authenticated full-surah IndoPak + English + Translit + Audio, D1 cached)
  if (method === "GET" && path === "/api/faith/surah") {
    const surah = Number(url.searchParams.get("surah"));
    if (!Number.isInteger(surah) || surah < 1 || surah > 114) {
      throw new ResponseError(400, "Invalid surah number");
    }
    const cacheKey = `surah:indopak:${surah}`;
    try {
      const cached = await env.DB.prepare(
        "SELECT payload_json FROM faith_daily_cache WHERE cache_key = ?"
      ).bind(cacheKey).first();
      if (cached?.payload_json) {
        return json({ ...JSON.parse(cached.payload_json), cached: true });
      }
    } catch {}

    let upstreamRes;
    let indoPakRes = null;
    try {
      [upstreamRes, indoPakRes] = await Promise.all([
        fetch(
          `https://api.alquran.cloud/v1/surah/${surah}/editions/quran-uthmani,en.sahih,en.transliteration,ar.alafasy`,
          { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(10000) }
        ),
        fetch(
          `https://cdn.jsdelivr.net/gh/fawazahmed0/quran-api@1/editions/ara-quranindopak/${surah}.json`,
          { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(8000) }
        ).catch(() => null)
      ]);
    } catch {
      throw new ResponseError(502, "Could not load this surah right now.");
    }
    if (!upstreamRes.ok) throw new ResponseError(502, "Could not load this surah right now.");
    const upstreamJson = await upstreamRes.json().catch(() => null);
    const indoPakJson = indoPakRes?.ok ? await indoPakRes.json().catch(() => null) : null;
    const editions = Array.isArray(upstreamJson?.data) ? upstreamJson.data : [];
    const arabicEd = editions.find((e) => e?.edition?.identifier === "quran-uthmani");
    const englishEd = editions.find((e) => e?.edition?.identifier === "en.sahih");
    const translitEd = editions.find((e) => e?.edition?.identifier === "en.transliteration");
    const audioEd = editions.find((e) => e?.edition?.identifier === "ar.alafasy");
    if (!arabicEd?.ayahs?.length || !englishEd?.ayahs?.length) {
      throw new ResponseError(502, "Could not load this surah right now.");
    }

    const indoByVerse = new Map();
    for (const v of indoPakJson?.chapter ?? []) {
      if (v?.verse && v?.text) indoByVerse.set(Number(v.verse), String(v.text));
    }

    const ayahs = arabicEd.ayahs.map((a, i) => {
      const num = Number(a.numberInSurah) || (i + 1);
      return {
        numberInSurah: num,
        arabic: indoByVerse.get(num) || a.text || "",
        translation: englishEd.ayahs[i]?.text || "",
        transliteration: translitEd?.ayahs?.[i]?.text || "",
        audioUrl: audioEd?.ayahs?.[i]?.audio || ""
      };
    });
    const payload = {
      surahNumber: Number(arabicEd.number) || surah,
      surahNameArabic: arabicEd.name || "",
      surahNameEnglish: arabicEd.englishName || `Surah ${surah}`,
      surahNameMeaning: arabicEd.englishNameTranslation || "",
      ayahCount: ayahs.length,
      ayahs
    };

    try {
      await env.DB.prepare(
        `INSERT INTO faith_daily_cache (cache_key, day_key, surah, ayah, payload_json, fetched_at)
         VALUES (?, ?, ?, 0, ?, ?)
         ON CONFLICT(cache_key) DO UPDATE SET payload_json = excluded.payload_json, fetched_at = excluded.fetched_at`
      ).bind(cacheKey, "9999-12-31", surah, JSON.stringify(payload), new Date().toISOString()).run();
    } catch {}

    return json({ ...payload, cached: false });
  }

  // GET /api/faith/duas (authenticated categorized duas proxy + D1 cache)
  if (method === "GET" && path === "/api/faith/duas") {
    const cacheKey = "duas:all";
    try {
      const cached = await env.DB.prepare(
        "SELECT payload_json FROM faith_daily_cache WHERE cache_key = ?"
      ).bind(cacheKey).first();
      if (cached?.payload_json) {
        return json({ ...JSON.parse(cached.payload_json), cached: true });
      }
    } catch {}

    let upstreamRes;
    try {
      upstreamRes = await fetch("https://ummahapi.com/api/duas", {
        headers: { Accept: "application/json" },
        signal: AbortSignal.timeout(10000)
      });
    } catch {
      throw new ResponseError(502, "Could not load duas right now.");
    }
    if (!upstreamRes.ok) throw new ResponseError(502, "Could not load duas right now.");
    const upstreamJson = await upstreamRes.json().catch(() => null);
    const rawData = upstreamJson?.data;
    if (!Array.isArray(rawData?.duas)) throw new ResponseError(502, "Could not load duas right now.");

    const payload = {
      categories: (rawData.categories ?? []).map((c) => ({
        id: String(c.id || ""),
        name: String(c.name || ""),
        count: Number(c.count) || 0
      })),
      duas: rawData.duas.map((d) => ({
        id: d.id,
        category: String(d.category || ""),
        title: String(d.title || ""),
        arabic: String(d.arabic || ""),
        transliteration: String(d.transliteration || ""),
        translation: String(d.translation || ""),
        repeat: Number(d.repeat) || 1
      }))
    };

    try {
      await env.DB.prepare(
        `INSERT INTO faith_daily_cache (cache_key, day_key, surah, ayah, payload_json, fetched_at)
         VALUES (?, ?, 0, 0, ?, ?)
         ON CONFLICT(cache_key) DO UPDATE SET payload_json = excluded.payload_json, fetched_at = excluded.fetched_at`
      ).bind(cacheKey, "9999-12-31", JSON.stringify(payload), new Date().toISOString()).run();
    } catch {}

    return json({ ...payload, cached: false });
  }

  // GET /api/faith/hadiths (authenticated authentic 40 Nawawi hadiths — Arabic + English, cached in D1)
  if (method === "GET" && path === "/api/faith/hadiths") {
    const cacheKey = "hadiths:nawawi";
    try {
      const cached = await env.DB.prepare(
        "SELECT payload_json FROM faith_daily_cache WHERE cache_key = ?"
      ).bind(cacheKey).first();
      if (cached?.payload_json) {
        return json({ ...JSON.parse(cached.payload_json), cached: true });
      }
    } catch {}

    let enRes;
    let arRes;
    try {
      [enRes, arRes] = await Promise.all([
        fetch("https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/eng-nawawi.min.json", {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(9000)
        }),
        fetch("https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-nawawi.min.json", {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(9000)
        })
      ]);
    } catch {
      throw new ResponseError(502, "Could not load hadiths right now.");
    }
    if (!enRes.ok) throw new ResponseError(502, "Could not load hadiths right now.");
    const enJson = await enRes.json().catch(() => null);
    const arJson = arRes?.ok ? await arRes.json().catch(() => null) : null;
    const enList = Array.isArray(enJson?.hadiths) ? enJson.hadiths : [];
    if (!enList.length) throw new ResponseError(502, "Could not load hadiths right now.");

    const cleanHadithText = (s) => String(s || "").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").trim();
    const arByNum = new Map();
    for (const h of arJson?.hadiths ?? []) {
      if (h?.hadithnumber && h?.text) arByNum.set(Number(h.hadithnumber), cleanHadithText(h.text));
    }
    const hadiths = enList
      .filter((h) => h?.text && cleanHadithText(h.text).length > 12)
      .map((h) => ({
        number: Number(h.hadithnumber) || 0,
        english: cleanHadithText(h.text),
        arabic: arByNum.get(Number(h.hadithnumber)) || ""
      }));

    const payload = { total: hadiths.length, hadiths };
    try {
      await env.DB.prepare(
        `INSERT INTO faith_daily_cache (cache_key, day_key, surah, ayah, payload_json, fetched_at)
         VALUES (?, ?, 0, 0, ?, ?)
         ON CONFLICT(cache_key) DO UPDATE SET payload_json = excluded.payload_json, fetched_at = excluded.fetched_at`
      ).bind(cacheKey, "9999-12-31", JSON.stringify(payload), new Date().toISOString()).run();
    } catch {}

    return json({ ...payload, cached: false });
  }

  // GET /api/faith/prayers (authenticated live Quwwatul Islam Masjid Preston timetable, cached per UK day)
  if (method === "GET" && path === "/api/faith/prayers") {
    const dayKey = ukDayKey();
    const cacheKey = `prayers:quwwat:${dayKey}`;
    try {
      const cached = await env.DB.prepare(
        "SELECT payload_json FROM faith_daily_cache WHERE cache_key = ?"
      ).bind(cacheKey).first();
      if (cached?.payload_json) {
        return json({ ...JSON.parse(cached.payload_json), dayKey, cached: true });
      }
    } catch {}

    let htmlRes;
    try {
      htmlRes = await fetch("https://www.quwwat.org.uk/masjid/prayer-times", {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; OurDays/1.0)",
          Accept: "text/html"
        },
        signal: AbortSignal.timeout(10000)
      });
    } catch {
      throw new ResponseError(502, "Could not load prayer times right now.");
    }
    if (!htmlRes.ok) throw new ResponseError(502, "Could not load prayer times right now.");
    const html = await htmlRes.text();

    // Parse Next.js embedded initialRows JSON cleanly (supports both escaped & unescaped payloads)
    const parseEscaped = (raw) => raw.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    let rows = [];
    const rowsEsc = html.match(/\\"initialRows\\":(\[[^\]]+\])/);
    const rowsPlain = !rowsEsc ? html.match(/"initialRows":(\[[^\]]+\])/) : null;
    try {
      const rawArr = rowsEsc ? parseEscaped(rowsEsc[1]) : rowsPlain?.[1];
      if (rawArr) rows = JSON.parse(rawArr);
    } catch {}

    if (!Array.isArray(rows) || rows.length < 5) {
      throw new ResponseError(502, "Could not read today’s prayer timetable.");
    }

    const sunriseMatch = html.match(/\\"initialSunrise\\":\\"([^"\\]+)\\"/) || html.match(/"initialSunrise":"([^"]+)"/);
    const hijriMatch = html.match(/\\"hijri\\":\\"([^"\\]+)\\"/) || html.match(/"hijri":"([^"]+)"/);
    const khutbahMatch = html.match(/Khutbah<\/dt><dd[^>]*>([^<]+)<\/dd>/i);
    const salahMatch = html.match(/Salah<\/dt><dd[^>]*>([^<]+)<\/dd>/i);

    const payload = {
      masjid: "Quwwatul Islam Masjid",
      city: "Preston",
      dayKey,
      hijri: hijriMatch?.[1] || "",
      sunrise: sunriseMatch?.[1] || "",
      jumuah: {
        khutbah: khutbahMatch?.[1]?.trim() || "12:40 PM",
        salah: salahMatch?.[1]?.trim() || "1:00 PM"
      },
      prayers: rows.map((r) => ({
        name: String(r.english || ""),
        arabic: String(r.arabic || ""),
        begins: String(r.azan || ""),
        jamaah: String(r.jamaat || "")
      }))
    };

    try {
      await env.DB.prepare(
        `INSERT INTO faith_daily_cache (cache_key, day_key, surah, ayah, payload_json, fetched_at)
         VALUES (?, ?, 0, 0, ?, ?)
         ON CONFLICT(cache_key) DO UPDATE SET payload_json = excluded.payload_json, fetched_at = excluded.fetched_at`
      ).bind(cacheKey, dayKey, JSON.stringify(payload), new Date().toISOString()).run();
    } catch {}

    return json({ ...payload, cached: false });
  }

  // GET /api/faith/saved (private per-user saved ayahs, duas & hadiths)
  if (method === "GET" && path === "/api/faith/saved") {
    try {
      const res = await env.DB.prepare(
        `SELECT item_key, kind, title, subtitle, arabic, transliteration, translation, audio_url, meta_json, created_at
         FROM faith_saved WHERE user_id = ? ORDER BY created_at DESC LIMIT 200`
      ).bind(user.id).all();
      const items = (res.results ?? []).map((r) => ({
        key: r.item_key,
        kind: r.kind,
        title: r.title,
        subtitle: r.subtitle || "",
        arabic: r.arabic || "",
        transliteration: r.transliteration || "",
        translation: r.translation || "",
        audioUrl: r.audio_url || "",
        meta: (() => { try { return JSON.parse(r.meta_json || "{}"); } catch { return {}; } })(),
        createdAt: r.created_at
      }));
      return json({ items });
    } catch {
      return json({ items: [] });
    }
  }

  // POST /api/faith/saved (save a bookmark privately for current user)
  if (method === "POST" && path === "/api/faith/saved") {
    const body = await readJsonBody(request);
    const key = String(body.key || "").trim().slice(0, 80);
    const kind = ["ayah", "dua", "hadith", "lesson"].includes(body.kind) ? body.kind : null;
    const title = String(body.title || "").trim().slice(0, 140);
    if (!key || !kind || !title) throw new ResponseError(400, "Invalid saved item");
    const now = new Date().toISOString();
    const metaJson = JSON.stringify(body.meta && typeof body.meta === "object" ? body.meta : {}).slice(0, 1000);
    await env.DB.prepare(
      `INSERT INTO faith_saved (user_id, item_key, kind, title, subtitle, arabic, transliteration, translation, audio_url, meta_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(user_id, item_key) DO UPDATE SET
         title = excluded.title,
         subtitle = excluded.subtitle,
         arabic = excluded.arabic,
         transliteration = excluded.transliteration,
         translation = excluded.translation,
         audio_url = excluded.audio_url,
         meta_json = excluded.meta_json`
    ).bind(
      user.id,
      key,
      kind,
      title,
      String(body.subtitle || "").slice(0, 160),
      String(body.arabic || "").slice(0, 4000),
      String(body.transliteration || "").slice(0, 3000),
      String(body.translation || "").slice(0, 4000),
      String(body.audioUrl || "").slice(0, 300),
      metaJson,
      now
    ).run();
    return json({ ok: true, key, createdAt: now }, 201);
  }

  // DELETE /api/faith/saved/:key (remove a private saved bookmark for current user)
  const savedMatch = path.match(/^\/api\/faith\/saved\/([^/]{1,120})$/);
  if (savedMatch && method === "DELETE") {
    const key = decodeURIComponent(savedMatch[1]);
    await env.DB.prepare("DELETE FROM faith_saved WHERE user_id = ? AND item_key = ?").bind(user.id, key).run();
    return json({ ok: true, key });
  }

  // PUT /api/settings (Sajid-only; anniversary date is permanent in code)
  if (method === "PUT" && path === "/api/settings") {
    if (user.id !== "sajid") throw new ResponseError(403, "Vault settings are managed by Sajid");
    const body = await readJsonBody(request);
    const coverPhoto = body.coverPhoto ? String(body.coverPhoto).slice(0, 160) : null;
    const lockEnabled = body.lockEnabled === false ? 0 : 1;
    const personalised = body.personalised ? 1 : 0;
    const now = new Date().toISOString();
    await env.DB.prepare(
      "UPDATE vault_settings SET cover_photo_id = ?, lock_enabled = ?, personalised = ?, updated_at = ? WHERE id = 1"
    ).bind(coverPhoto, lockEnabled, personalised, now).run();
    return json({ ok: true, updatedAt: now });
  }

  // POST /api/photos (multipart upload of full + thumb blobs to private R2)
  if (method === "POST" && path === "/api/photos") {
    const formData = await request.formData();
    const fullFile = formData.get("full");
    const thumbFile = formData.get("thumb");
    if (!(fullFile instanceof File)) throw new ResponseError(400, "Missing full photo");
    if (fullFile.size > MAX_FULL_PHOTO_BYTES) throw new ResponseError(413, "Photo exceeds 5 MB limit");
    const thumbBlob = thumbFile instanceof File ? thumbFile : fullFile;
    if (thumbBlob.size > MAX_THUMB_PHOTO_BYTES && thumbFile instanceof File) {
      throw new ResponseError(413, "Thumbnail exceeds 1 MB limit");
    }

    const fullBytes = new Uint8Array(await fullFile.arrayBuffer());
    const sha256 = await sha256Hex(fullBytes);
    const existing = await env.DB.prepare("SELECT id FROM photos WHERE sha256 = ?").bind(sha256).first();
    if (existing) {
      return json({ ok: true, id: existing.id, ref: `cloud:${existing.id}`, duplicate: true });
    }

    const id = `ph_${randomBase64Url(12)}`;
    const fullKey = `full/${id}.jpg`;
    const thumbKey = `thumb/${id}.jpg`;
    const contentType = fullFile.type?.startsWith("image/") ? fullFile.type : "image/jpeg";

    await Promise.all([
      env.PHOTOS.put(fullKey, fullBytes, { httpMetadata: { contentType } }),
      env.PHOTOS.put(thumbKey, thumbBlob.stream(), { httpMetadata: { contentType } })
    ]);

    await env.DB.prepare(
      "INSERT INTO photos (id, r2_full_key, r2_thumb_key, sha256, uploaded_by, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    ).bind(id, fullKey, thumbKey, sha256, user.id, new Date().toISOString()).run();

    return json({ ok: true, id, ref: `cloud:${id}`, duplicate: false }, 201);
  }

  // GET /api/photos/:id?size=thumb|full (authenticated private R2 stream)
  const photoMatch = path.match(/^\/api\/photos\/([a-zA-Z0-9_-]{3,80})$/);
  if (photoMatch && method === "GET") {
    const id = photoMatch[1];
    const size = url.searchParams.get("size") === "thumb" ? "thumb" : "full";
    const row = await env.DB.prepare("SELECT r2_full_key, r2_thumb_key FROM photos WHERE id = ?").bind(id).first();
    if (!row) return new Response("Not found", { status: 404 });

    const key = size === "thumb" ? row.r2_thumb_key : row.r2_full_key;
    const object = await env.PHOTOS.get(key);
    if (!object) return new Response("Not found", { status: 404 });

    const etag = object.httpEtag;
    if (request.headers.get("If-None-Match") === etag) {
      return new Response(null, { status: 304, headers: { ETag: etag, "Cache-Control": "private, max-age=31536000, immutable", Vary: "Cookie" } });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    if (!headers.has("Content-Type")) headers.set("Content-Type", "image/jpeg");
    headers.set("ETag", etag);
    headers.set("Cache-Control", "private, max-age=31536000, immutable");
    headers.set("Vary", "Cookie");
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(object.body, { headers });
  }

  return json({ error: "Not found" }, 404);
}

function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  if (!headers.has("X-Content-Type-Options")) headers.set("X-Content-Type-Options", "nosniff");
  if (!headers.has("X-Frame-Options")) headers.set("X-Frame-Options", "DENY");
  if (!headers.has("Referrer-Policy")) headers.set("Referrer-Policy", "no-referrer");
  if (!headers.has("Permissions-Policy")) headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers
  });
}

async function runDailyHousekeeping(env) {
  const nowIso = new Date().toISOString();
  const cutoff30d = new Date(Date.now() - 30 * 86_400_000).toISOString();

  // 1. Clean expired sessions, auth challenges & old daily ayah cache
  await env.DB.prepare("DELETE FROM sessions WHERE expires_at < ?").bind(nowIso).run();
  await env.DB.prepare("DELETE FROM auth_challenges WHERE expires_at < ?").bind(nowIso).run();
  try {
    const cutoff14d = shiftDayKey(ukDayKey(), -14);
    await env.DB.prepare("DELETE FROM faith_daily_cache WHERE day_key < ?").bind(cutoff14d).run();
  } catch {}

  // 2. Permanently purge soft-deleted memories older than 30 days
  await env.DB.prepare(
    "DELETE FROM memories WHERE deleted_at IS NOT NULL AND deleted_at < ?"
  ).bind(cutoff30d).run();

  // 3. Clean unreferenced R2 photos older than 30 days
  const [memRes, settingsRow, oldPhotosRes] = await Promise.all([
    env.DB.prepare("SELECT photos_json FROM memories").all(),
    env.DB.prepare("SELECT cover_photo_id FROM vault_settings WHERE id = 1").first(),
    env.DB.prepare("SELECT id, r2_full_key, r2_thumb_key FROM photos WHERE created_at < ?").bind(cutoff30d).all()
  ]);

  const referenced = new Set();
  if (settingsRow?.cover_photo_id && String(settingsRow.cover_photo_id).startsWith("cloud:")) {
    referenced.add(String(settingsRow.cover_photo_id).slice(6));
  }
  for (const row of memRes.results ?? []) {
    try {
      const arr = JSON.parse(row.photos_json || "[]");
      if (Array.isArray(arr)) {
        for (const ref of arr) {
          if (typeof ref === "string" && ref.startsWith("cloud:")) {
            referenced.add(ref.slice(6));
          }
        }
      }
    } catch {}
  }

  for (const ph of oldPhotosRes.results ?? []) {
    if (referenced.has(ph.id)) continue;
    await Promise.all([
      env.PHOTOS.delete(ph.r2_full_key).catch(() => {}),
      env.PHOTOS.delete(ph.r2_thumb_key).catch(() => {})
    ]);
    await env.DB.prepare("DELETE FROM photos WHERE id = ?").bind(ph.id).run();
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      try {
        return withSecurityHeaders(await handleApi(request, env, url, ctx));
      } catch (err) {
        if (err instanceof ResponseError) {
          return withSecurityHeaders(json({ error: err.message }, err.status));
        }
        console.error(JSON.stringify({
          event: "api_error",
          path: url.pathname,
          method: request.method,
          error: err instanceof Error ? err.message : String(err)
        }));
        return withSecurityHeaders(json({ error: "Internal server error" }, 500));
      }
    }
    const assetRes = await env.ASSETS.fetch(request);
    return withSecurityHeaders(assetRes);
  },

  async scheduled(_event, env, ctx) {
    ctx.waitUntil(runDailyHousekeeping(env).catch((err) => {
      console.error("Housekeeping failed:", err instanceof Error ? err.message : String(err));
    }));
  }
};
