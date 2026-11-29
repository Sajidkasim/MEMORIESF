"use strict";

const icons = {
  brand: '<path d="M12 20 5.5 14a4.1 4.1 0 0 1 6-5.6l.5.5.5-.5a4.1 4.1 0 0 1 6 5.6Z"/><path d="M12 2v3m-1.5-1.5h3m6 1v3m-1.5-1.5h3"/>',
  heart: '<path d="M20.8 4.6a5 5 0 0 0-7.1 0L12 6.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 20.5l8.8-8.8a5 5 0 0 0 0-7.1Z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.7 2.3 2 .9 2.2-1 2.8 2.8-1 2.2.9 2L23 13v2l-2.4.8-.9 2 1 2.2-2.2 2.2-2.2-1-2 .8L13 24" transform="translate(1.8 -.1) scale(.85)"/><path d="m9.7 19.4-1.8-.7-1.8.8-1.9-1.9.9-1.9-.8-1.7-2-.7v-2.7l2-.7.8-1.7-.9-1.9 1.9-1.9 1.9.9 1.7-.8" />',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
  moon: '<path d="M20.5 15.8A9 9 0 0 1 8.2 3.5 9 9 0 1 0 20.5 15.8Z"/>',
  "arrow-right": '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  "chevron-left": '<path d="m15 18-6-6 6-6"/>',
  "chevron-right": '<path d="m9 18 6-6-6-6"/>',
  "chevron-down": '<path d="m6 9 6 6 6-6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  edit: '<path d="m15 5 4 4M4 20l4.5-1 11-11a2.8 2.8 0 0 0-4-4l-11 11Z"/>',
  pin: '<path d="M20 10c0 6-8 11-8 11s-8-5-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  letter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6M4 17l5-5m11 5-5-5"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 16-5-5-8 10"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
  spark: '<path d="m12 3 2.1 5.9L20 11l-5.9 2.1L12 19l-2.1-5.9L4 11l5.9-2.1Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M8 3v4m8-4v4M3 10h18"/>',
  download: '<path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16"/>',
  upload: '<path d="M12 15V4m0 0-4 4m4-4 4 4M4 19h16"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m11 12 8-8m-3 3 2 2m-5 0 2 2"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.1 0l2.8-2.8a5 5 0 0 0-7.1-7.1L11 4.9"/><path d="M14 11a5 5 0 0 0-7.1 0L4.1 13.8a5 5 0 1 0 7.1 7.1L13 19.1"/>',
  home: '<path d="M3 10.5 12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H15v-6h-6v6H4.5A1.5 1.5 0 0 1 3 20Z"/>',
  layers: '<path d="m12 3 9 4.5-9 4.5-9-4.5Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/>',
  template: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><path d="M4 10h16M10 10v10"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
  check: '<path d="m5 13 4 4L19 7"/>'
};

const DEFAULT_START_YEAR = 2013;
const CURRENT_YEAR = new Date().getFullYear();
const DEFAULT_ANNIVERSARY = "2013-12-06";
const MONTHS = Array.from({ length: 12 }, (_, index) =>
  new Intl.DateTimeFormat("en-GB", { month: "long", timeZone: "UTC" }).format(Date.UTC(2020, index, 1))
);
const SEASONS = { Spring: 4, Summer: 7, Autumn: 10, Winter: 12 };
const SEASON_NAMES = Object.keys(SEASONS);
const MAX_PHOTOS = 6;
const UNLOCK_GRACE_MS = 15 * 60 * 1000;
const UNLOCK_STORAGE_KEY = "memories-sf-unlocked-at";
const DRAFT_STORAGE_KEY = "memories-sf-editor-draft";
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

const $ = (selector) => document.querySelector(selector);
const reader = $("#reader-dialog");
const readerInner = $("#reader-inner");
const editor = $("#editor-dialog");
const settings = $("#settings-dialog");
const yearsDialog = $("#years-dialog");
const activityDialog = $("#activity-dialog");
const searchDialog = $("#search-dialog");
const mapDialog = $("#map-dialog");
const scheduleDialog = $("#schedule-dialog");
const templatesDialog = $("#templates-dialog");
const heartsDialog = $("#hearts-dialog");
const trashDialog = $("#trash-dialog");
const form = $("#memory-form");
const scheduleForm = $("#schedule-form");

function icon(name) {
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
}

function withIcon(node, name) {
  node.innerHTML = icon(name);
  return node;
}

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content !== undefined) node.textContent = content;
  return node;
}

function photo(name) {
  return `assets/${name}.jpg`;
}

function sample(id, title, date, author, story, extras, ...photos) {
  return {
    id,
    title,
    date,
    author,
    story,
    photos: photos.map(photo),
    milestone: Boolean(extras?.milestone),
    partnerNote: extras?.partnerNote ?? null,
    sample: true
  };
}

function initialState() {
  const memories = [
    {
      id: "our-beginning",
      title: "Where it all began",
      date: { mode: "day", value: DEFAULT_ANNIVERSARY },
      author: "Sajid & Flaka",
      story: "The day we met and got together.",
      photos: [photo("december")],
      milestone: true,
      partnerNote: null,
      sample: false
    },
    sample("slow", "A little slower by the lake", { mode: "day", value: "2026-09-13" }, "Flaka", "The light went soft, the boats came in, and we decided dinner could wait a little longer.", { milestone: true }, "lake-como", "ferry"),
    sample("coffee", "Coffee in the sun", { mode: "month", year: 2026, month: 5 }, "Sajid", "We found the little table by the window and stayed for a second cup—long enough to forget what else we had planned that morning.", {}),
    sample("coast", "The long way back", { mode: "month", year: 2026, month: 3 }, "Flaka", "We took the coastal path home. Windy, cold, and worth it.", {}, "coast"),
    sample("ferry", "The last ferry", { mode: "season", year: 2025, season: "Summer" }, "Sajid", "The sky had already gone pink by the time we made it to the crossing.", {}, "ferry"),
    sample("chairs", "Two chairs in the sun", { mode: "season", year: 2024, season: "Spring" }, "Flaka", "We brought the chairs outside and spent an entire afternoon talking.", {}, "garden"),
    sample("rain", "A rainy evening out", { mode: "month", year: 2022, month: 12 }, "Sajid", "We stopped under the lights to wait for the rain to pass.", {}, "december"),
    sample("window", "The table by the window", { mode: "year", year: 2019 }, "Flaka", "Somehow, we always ended up at the same little spot.", {}, "coffee"),
    sample("summer", "A summer by the sea", { mode: "season", year: 2016, season: "Summer" }, "Flaka", "The sand was still warm when we headed back along the path.", { partnerNote: { author: "Sajid", text: "You still had sand in your shoes on the train home and laughed the whole way back." } }, "coast", "ferry"),
    sample("harbour", "Along the harbour", { mode: "month", year: 2014, month: 8 }, "Sajid", "We watched the boats and made plans for the next time.", {}, "lake-como")
  ];
  return {
    memories,
    anniversary: DEFAULT_ANNIVERSARY,
    author: "Sajid",
    coverPhoto: null,
    lockEnabled: true,
    personalised: false,
    scheduleBlocks: [],
    scheduleTemplates: [],
    hearts: { sajid: 0, flaka: 0 },
    heartsDay: nowDate(),
    heartStats: null,
    offlineQueue: []
  };
}

let state = initialState();
let database = null;
let selectedMemory = null;
let editingId = null;
let draftPhotos = [];
let draftCaptions = {};
let selectedPhotoIndex = 0;
let pendingCoverPhoto = undefined;
let dateDrafts = new Map();
let activePrecision = "day";
let detectedExifDate = null;
let busy = false;
let photoTask = null;
let letterDraft = false;
let toastTimer;

let filter = "all";
let searchChip = "all";
let activeYear = CURRENT_YEAR;
let hasUserNavigatedYear = false;
let yearList = [];
const yearScrollOffsets = new Map();
const photoUrlCache = new Map();
const photoThumbCache = new Map();

let cloudMode = false;
let cloudUser = null;
let cloudPasskeyCount = 0;
let cloudHasPasskeys = false;
let lastSyncedAt = null;
let syncInFlight = false;
let backgroundSyncTimer = 0;
let swRegistration = null;
let pushPublicKey = "";
let pushConfigured = false;
let pushSubscribed = false;
let pendingPushMemoryId = null;
let selectedWho = "sajid";
try { selectedWho = localStorage.getItem("memories-sf-who") || "sajid"; } catch {}

/* ------------------------------------------------------------------
   IndexedDB v2 (Separated Metadata Vault + Dedicated Photo Store)
------------------------------------------------------------------ */

function connectDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("evermore-journal", 2);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains("vault")) db.createObjectStore("vault");
      if (!db.objectStoreNames.contains("photos")) db.createObjectStore("photos");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error("Vault storage is busy"));
  });
}

function idbGet(storeName, key) {
  return new Promise((resolve, reject) => {
    const request = database.transaction(storeName).objectStore(storeName).get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function idbPut(storeName, key, value) {
  return new Promise((resolve, reject) => {
    const tx = database.transaction(storeName, "readwrite");
    tx.objectStore(storeName).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
}

function idbGetAllEntries(storeName) {
  return new Promise((resolve, reject) => {
    const tx = database.transaction(storeName);
    const store = tx.objectStore(storeName);
    const keysReq = store.getAllKeys();
    const valsReq = store.getAll();
    tx.oncomplete = () => {
      const result = new Map();
      keysReq.result.forEach((key, i) => result.set(key, valsReq.result[i]));
      resolve(result);
    };
    tx.onabort = () => reject(tx.error);
  });
}

async function persist(update) {
  if (!database) throw new Error("Storage unavailable");
  state = await new Promise((resolve, reject) => {
    const tx = database.transaction("vault", "readwrite");
    const vault = tx.objectStore("vault");
    const request = vault.get("local-vault");
    let next;
    request.onsuccess = () => {
      next = update(request.result ?? state);
      vault.put(next, "local-vault");
    };
    tx.oncomplete = () => resolve(next);
    tx.onabort = () => reject(tx.error);
  });
}

function makeId(prefix = "p") {
  const nums = Array.from(crypto.getRandomValues(new Uint32Array(3)), (n) => n.toString(16));
  return `${prefix}-${nums.join("-")}`;
}

async function dataUrlToBlob(dataUrl) {
  const response = await fetch(dataUrl);
  return response.blob();
}

async function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const readerObj = new FileReader();
    readerObj.onload = () => resolve(readerObj.result);
    readerObj.onerror = () => reject(readerObj.error);
    readerObj.readAsDataURL(blob);
  });
}

async function hashBlob(blob) {
  try {
    const buffer = await blob.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", buffer);
    return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return null;
  }
}

async function hydratePhotoCache() {
  if (!database) return;
  try {
    const entries = await idbGetAllEntries("photos");
    for (const [id, record] of entries) {
      if (!record?.blob) continue;
      if (!photoUrlCache.has(id)) photoUrlCache.set(id, URL.createObjectURL(record.blob));
      if (record.thumbBlob && !photoThumbCache.has(id)) {
        photoThumbCache.set(id, URL.createObjectURL(record.thumbBlob));
      }
    }
  } catch {
    // Non-fatal; fallback reads on demand
  }
}

async function migrateLegacyPhotos(saved) {
  if (!saved || !database) return saved;
  let changed = false;
  const migrateRef = async (ref) => {
    if (typeof ref === "string" && ref.startsWith("data:image/")) {
      const blob = await dataUrlToBlob(ref);
      const id = makeId("img");
      const hash = await hashBlob(blob);
      await idbPut("photos", id, { blob, thumbBlob: blob, hash });
      photoUrlCache.set(id, URL.createObjectURL(blob));
      photoThumbCache.set(id, photoUrlCache.get(id));
      changed = true;
      return `idb:${id}`;
    }
    return ref;
  };
  const memories = [];
  for (const memory of saved.memories ?? []) {
    const nextPhotos = [];
    for (const ref of memory.photos ?? []) nextPhotos.push(await migrateRef(ref));
    memories.push({ milestone: false, partnerNote: null, ...memory, photos: nextPhotos });
  }
  const coverPhoto = saved.coverPhoto ? await migrateRef(saved.coverPhoto) : null;
  const merged = {
    author: "Sajid",
    lockEnabled: true,
    personalised: false,
    scheduleBlocks: [],
    scheduleTemplates: [],
    hearts: { sajid: 0, flaka: 0 },
    heartsDay: nowDate(),
    ...saved,
    anniversary: DEFAULT_ANNIVERSARY,
    coverPhoto,
    memories
  };
  if (merged.heartsDay !== nowDate()) {
    merged.hearts = { sajid: 0, flaka: 0 };
    merged.heartsDay = nowDate();
    changed = true;
  }
  if (changed) {
    await idbPut("vault", "local-vault", merged);
  }
  return merged;
}

function resolvePhotoSrc(ref, preferThumb = false) {
  if (!ref) return "";
  if (ref === "assets/lake.jpg") return "assets/lake-como.jpg";
  if (ref.startsWith("cloud:")) {
    const id = ref.slice(6);
    if (preferThumb && photoThumbCache.has(id)) return photoThumbCache.get(id);
    if (!preferThumb && photoUrlCache.has(id)) return photoUrlCache.get(id);
    return `/api/photos/${encodeURIComponent(id)}?size=${preferThumb ? "thumb" : "full"}`;
  }
  if (ref.startsWith("idb:")) {
    const id = ref.slice(4);
    if (preferThumb && photoThumbCache.has(id)) return photoThumbCache.get(id);
    if (photoUrlCache.has(id)) return photoUrlCache.get(id);
    return "";
  }
  return ref;
}

function displayImage(ref, className = "", loading = "eager", preferThumb = false) {
  const img = element("img", className);
  img.alt = "";
  img.loading = loading;
  img.decoding = "async";
  img.draggable = false;
  const src = resolvePhotoSrc(ref, preferThumb);
  if (src) {
    img.src = src;
  } else if (ref?.startsWith("idb:") && database) {
    const id = ref.slice(4);
    idbGet("photos", id).then((record) => {
      if (!record?.blob) return;
      const fullUrl = photoUrlCache.get(id) ?? URL.createObjectURL(record.blob);
      photoUrlCache.set(id, fullUrl);
      const thumbUrl = record.thumbBlob ? (photoThumbCache.get(id) ?? URL.createObjectURL(record.thumbBlob)) : fullUrl;
      photoThumbCache.set(id, thumbUrl);
      img.src = preferThumb ? thumbUrl : fullUrl;
    }).catch(() => {});
  }
  return img;
}

/* ------------------------------------------------------------------
   Zero-Dependency JPEG EXIF Date Reader
------------------------------------------------------------------ */

async function extractExifDate(file) {
  try {
    const slice = await file.slice(0, 131072).arrayBuffer();
    const view = new DataView(slice);
    if (view.byteLength < 12 || view.getUint16(0, false) !== 0xffd8) return null;
    let offset = 2;
    while (offset + 4 < view.byteLength) {
      const marker = view.getUint16(offset, false);
      offset += 2;
      if (marker === 0xffe1) {
        if (view.getUint32(offset + 2, false) !== 0x45786966) return null; // "Exif"
        const tiffStart = offset + 8;
        const little = view.getUint16(tiffStart, false) === 0x4949;
        const firstIfd = view.getUint32(tiffStart + 4, little);
        const readAscii = (pos, count) => {
          let out = "";
          for (let i = 0; i < count && pos + i < view.byteLength; i++) {
            const ch = view.getUint8(pos + i);
            if (!ch) break;
            out += String.fromCharCode(ch);
          }
          return out;
        };
        const parseIfd = (ifdOffset) => {
          if (ifdOffset + 2 > view.byteLength) return {};
          const entries = view.getUint16(ifdOffset, little);
          const found = {};
          for (let i = 0; i < entries; i++) {
            const entry = ifdOffset + 2 + i * 12;
            if (entry + 12 > view.byteLength) break;
            const tag = view.getUint16(entry, little);
            const count = view.getUint32(entry + 4, little);
            const valueOffset = view.getUint32(entry + 8, little);
            if (tag === 0x8769) found.exifPtr = tiffStart + valueOffset;
            if (tag === 0x9003 || tag === 0x0132) {
              const raw = readAscii(tiffStart + valueOffset, Math.min(count, 24));
              const match = raw.match(/^(\d{4}):(\d{2}):(\d{2})/);
              if (match) found[tag] = `${match[1]}-${match[2]}-${match[3]}`;
            }
          }
          return found;
        };
        const ifd0 = parseIfd(tiffStart + firstIfd);
        if (ifd0.exifPtr) {
          const exif = parseIfd(ifd0.exifPtr);
          if (exif[0x9003]) return exif[0x9003];
        }
        return ifd0[0x0132] ?? null;
      }
      if ((marker & 0xff00) !== 0xff00) break;
      const size = view.getUint16(offset, false);
      offset += size;
    }
  } catch {
    return null;
  }
  return null;
}

async function processPhotoFile(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  try {
    img.src = url;
    await img.decode();

    const makeBlob = (maxSide, quality) => new Promise((resolve, reject) => {
      const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#faf7f0";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Encode failed"))), "image/jpeg", quality);
    });

    const [blob, thumbBlob] = await Promise.all([makeBlob(1600, 0.86), makeBlob(560, 0.8)]);
    const hash = await hashBlob(blob);

    if (cloudMode && cloudUser && navigator.onLine !== false) {
      try {
        const uploaded = await uploadPhotoBlobsToCloud(blob, thumbBlob);
        const id = uploaded.id;
        if (database) await idbPut("photos", id, { blob, thumbBlob, hash });
        photoUrlCache.set(id, URL.createObjectURL(blob));
        photoThumbCache.set(id, URL.createObjectURL(thumbBlob));
        return { ref: uploaded.ref, hash, duplicate: Boolean(uploaded.duplicate) };
      } catch (err) {
        if (err && typeof err.status === "number" && err.status >= 400 && err.status < 500) {
          throw err;
        }
        // Offline or network hiccup: save locally in IndexedDB and upload automatically on reconnect
      }
    }

    const id = makeId("img");
    if (database) await idbPut("photos", id, { blob, thumbBlob, hash });
    photoUrlCache.set(id, URL.createObjectURL(blob));
    photoThumbCache.set(id, URL.createObjectURL(thumbBlob));
    return { ref: `idb:${id}`, hash, duplicate: false };
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* ------------------------------------------------------------------
   Dates, Years & Helpers
------------------------------------------------------------------ */

function anniversaryStartYear() {
  const y = Number(String(state.anniversary || DEFAULT_ANNIVERSARY).slice(0, 4));
  return Number.isFinite(y) && y >= 1950 ? y : DEFAULT_START_YEAR;
}

function allVaultYears() {
  const memoryYears = state.memories.map((m) => dateParts(m.date)[0]).filter(Boolean);
  const start = Math.min(anniversaryStartYear(), DEFAULT_START_YEAR, ...memoryYears);
  const end = Math.max(CURRENT_YEAR, ...memoryYears);
  const list = [];
  for (let y = end; y >= start; y--) list.push(y);
  return list;
}

function dateParts(date) {
  if (!date) return [CURRENT_YEAR, 0, 0];
  if (date.mode === "day" && date.value) return date.value.split("-").map(Number);
  return [
    date.year || CURRENT_YEAR,
    date.mode === "season" ? (SEASONS[date.season] ?? 6) : (date.month ?? 0),
    0
  ];
}

function dateLabel(date) {
  const [yearNumber, month, day] = dateParts(date);
  if (date.mode === "day" && day && month) return `${day} ${MONTHS[month - 1]} ${yearNumber}`;
  if (date.mode === "month" && month) return `${MONTHS[month - 1]} ${yearNumber}`;
  if (date.mode === "season") return `${date.season} ${yearNumber}`;
  return String(yearNumber);
}

function defaultTimelineYear() {
  const realYears = state.memories
    .filter((m) => !m.sample)
    .map((m) => dateParts(m.date)[0])
    .filter(Boolean);
  if (realYears.length) return Math.max(...realYears);
  const anyYears = state.memories
    .map((m) => dateParts(m.date)[0])
    .filter(Boolean);
  return anyYears.length ? Math.max(...anyYears) : CURRENT_YEAR;
}

function cardDateLabel(memory) {
  const [, month, day] = dateParts(memory.date);
  if (memory.date.mode === "day" && day && month) return `${day} ${MONTHS[month - 1]}`;
  if (memory.date.mode === "month" && month) return MONTHS[month - 1];
  if (memory.date.mode === "season") return memory.date.season;
  return "Moment";
}

function groupLabel(date) {
  if (date.mode === "season") return date.season;
  if (date.mode === "year") return "Moments";
  const [, month] = dateParts(date);
  return MONTHS[month - 1] ?? "Moments";
}

function sortValue(memory) {
  const [y, m, d] = dateParts(memory.date);
  return y * 10000 + m * 100 + d;
}

function countLabel(count) {
  return count === 1 ? "1 memory" : `${count} memories`;
}

function memoryPhotos(memory) {
  return memory.photos ?? [];
}

function memoryKind(memory) {
  return memoryPhotos(memory).length ? "photo" : "letter";
}

function authorMonogram(author) {
  if (!author) return "";
  if (author.includes("&")) return "S·F";
  return author.trim()[0].toUpperCase();
}

function isAnniversaryMemory(memory) {
  if (memory.id === "our-beginning") return true;
  if (memory.date.mode !== "day" || !memory.date.value || !state.anniversary) return false;
  return memory.date.value.slice(5) === state.anniversary.slice(5);
}

function slideChoice(group, buttons, value, attribute) {
  buttons.forEach((button, index) => {
    const isSelected = button.dataset[attribute] === value;
    button.setAttribute("aria-pressed", String(isSelected));
    if (isSelected) group.style.setProperty("--choice", index);
  });
}

function notify(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 3000);
}

function setBusy(value) {
  busy = value;
  document.querySelectorAll(".form-footer button, #clear-samples, #export-backup").forEach((button) => { button.disabled = value; });
}

const isIOSDevice = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
function triggerHaptic() {
  try {
    if (!isIOSDevice && typeof navigator.vibrate === "function") {
      navigator.vibrate(10);
    }
    const hapticLabel = $("#ios-haptic-label");
    if (hapticLabel) hapticLabel.click();
  } catch {}
}

/* ------------------------------------------------------------------
   Home Photo Carousel & Calm 1-Second Relationship Clock
------------------------------------------------------------------ */

function syncSheetScale() {
  const anySheetOpen = [...document.querySelectorAll("dialog.sheet")].some((d) => d.open && !d.classList.contains("is-closing"));
  document.body.classList.toggle("sheet-open", anySheetOpen);
}

function openDialog(dialog, focusEl = null) {
  if (!dialog) return;
  dialog.classList.remove("is-closing");
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  syncSheetScale();
  (focusEl || dialog).focus({ preventScroll: true });
}

function closeDialog(dialog, instant = false) {
  if (!dialog || !dialog.open) return;
  if (instant || motion.matches) {
    dialog.classList.remove("is-closing");
    dialog.close();
    return;
  }
  if (dialog.classList.contains("is-closing")) return;
  dialog.classList.add("is-closing");
  syncSheetScale();
  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    dialog.classList.remove("is-closing");
    if (dialog.open) dialog.close();
  };
  dialog.addEventListener("animationend", finish, { once: true });
  setTimeout(finish, 300);
}

function carousel(track, onSelect) {
  let index = -1;
  let stride = 0;
  let frame = 0;

  function paint(position) {
    if (motion.matches) return;
    for (let i = 0; i < track.children.length; i++) {
      const surface = track.children[i]?.firstElementChild;
      if (!surface) continue;
      const dist = Math.min(1, Math.abs(i - position));
      surface.style.setProperty("--card-scale", String(1 - dist * 0.055));
      surface.style.setProperty("--card-opacity", String(1 - dist * 0.24));
    }
  }

  function select(next, force = false) {
    if (!track.children[next] || (!force && next === index)) return;
    const previous = track.children[index];
    if (!force && previous) {
      if (previous.contains(document.activeElement)) track.focus({ preventScroll: true });
      previous.inert = true;
    }
    index = next;
    track.children[index].inert = false;
    for (const offset of [-1, 0, 1]) {
      const image = track.children[index + offset]?.querySelector("img");
      if (image) image.loading = "eager";
    }
    onSelect(index, track.children.length);
  }

  function readPosition() {
    frame = 0;
    if (!stride) return;
    const position = Math.max(0, Math.min(track.children.length - 1, track.scrollLeft / stride));
    paint(position);
    select(Math.round(position));
  }

  function move(to, animate = true) {
    if (!track.children[to]) return;
    if (animate && !motion.matches && stride && track.clientWidth) {
      track.scrollTo({ left: to * stride, behavior: "smooth" });
      return;
    }
    track.scrollTo({ left: to * stride, behavior: "instant" });
    paint(to);
    select(to);
  }

  function measure() {
    if (!track.clientWidth) return;
    const first = track.children[0];
    const second = track.children[1];
    const nextStride = second ? second.offsetLeft - first.offsetLeft : track.clientWidth;
    if (nextStride === stride) return;
    stride = nextStride;
    move(Math.max(0, index), false);
  }

  new ResizeObserver(measure).observe(track);
  track.addEventListener("scroll", () => {
    if (!frame) frame = requestAnimationFrame(readPosition);
  }, { passive: true });
  track.addEventListener("keydown", (event) => {
    const offset = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!offset || event.metaKey || event.altKey || event.ctrlKey) return;
    event.preventDefault();
    move(index + offset);
  });

  return {
    move,
    step: (amount) => move(index + amount),
    reset(to = 0) {
      index = -1;
      stride = 0;
      for (const slide of track.children) slide.inert = true;
      measure();
      if (track.children[to]) move(to, false);
      else onSelect(-1, 0);
    }
  };
}

const homeTrack = $("#home-photos");
const homeDots = $("#home-dots");
const homePhotoPill = $("#home-photo-pill");
let homeSlideMeta = [];

function updateHomePhotoPill(index) {
  const meta = homeSlideMeta[index];
  if (!homePhotoPill) return;
  if (!meta) {
    homePhotoPill.hidden = true;
    delete homePhotoPill.dataset.readMemory;
    delete homePhotoPill.dataset.open;
    delete homePhotoPill.dataset.action;
    return;
  }
  $("#home-photo-caption").textContent = meta.title;
  $("#home-photo-date").textContent = meta.date;
  delete homePhotoPill.dataset.readMemory;
  delete homePhotoPill.dataset.open;
  delete homePhotoPill.dataset.action;
  if (meta.readMemory) homePhotoPill.dataset.readMemory = meta.readMemory;
  else if (meta.open) homePhotoPill.dataset.open = meta.open;
  else if (meta.action) homePhotoPill.dataset.action = meta.action;
  homePhotoPill.hidden = false;
}

const homeCarousel = carousel(homeTrack, (index, total) => {
  $("#home-photo-position").textContent = total ? `${index + 1} of ${total}` : "";
  const dots = [...homeDots.children];
  dots.forEach((dot, i) => dot.setAttribute("aria-selected", String(i === index)));
  updateHomePhotoPill(index);
});

function pulseHeroCenter() {
  const block = $("#hero-center-block");
  if (!block || motion.matches) return;
  block.classList.remove("is-pulsing");
  void block.offsetWidth;
  block.classList.add("is-pulsing");
}

function refreshTogetherPhotos() {
  const ordered = [...state.memories].sort((a, b) => {
    if (a.id === "our-beginning") return -1;
    if (b.id === "our-beginning") return 1;
    return sortValue(b) - sortValue(a);
  });
  const seen = new Set();
  const slides = [];
  homeSlideMeta = [];

  if (state.coverPhoto) {
    seen.add(state.coverPhoto);
    const slide = element("figure", "home-frame");
    const print = element("div", "home-print");
    const image = displayImage(state.coverPhoto, "", "eager", false);
    image.alt = "Our vault cover photo";
    print.append(image);
    slide.append(print);
    slides.push(slide);
    homeSlideMeta.push({ title: "Sajid & Flaka", date: `Since ${anniversaryStartYear()}`, open: "settings" });
  }

  for (const memory of ordered) {
    for (const ref of memoryPhotos(memory)) {
      if (seen.has(ref) || slides.length >= 10) continue;
      seen.add(ref);
      const slide = element("figure", "home-frame");
      const print = element("div", "home-print");
      const image = displayImage(ref, "", slides.length < 2 ? "eager" : "lazy", false);
      image.alt = memory.title;
      print.append(image);
      slide.append(print);
      slides.push(slide);
      homeSlideMeta.push({ title: memory.title, date: String(dateParts(memory.date)[0]), readMemory: memory.id });
    }
  }
  if (!slides.length) {
    const slide = element("div", "home-frame");
    const print = element("div", "home-print home-placeholder");
    slide.append(print);
    slides.push(slide);
    homeSlideMeta.push({ title: "Add your first photo memory", date: "+", action: "add" });
  }
  homeTrack.replaceChildren(...slides);
  homeTrack.classList.toggle("is-single", slides.length <= 1);

  homeDots.replaceChildren();
  if (slides.length > 1) {
    slides.forEach((_, idx) => {
      const dot = element("button", "home-dot");
      dot.type = "button";
      dot.setAttribute("role", "tab");
      dot.setAttribute("aria-label", `Photo ${idx + 1} of ${slides.length}`);
      dot.setAttribute("aria-selected", String(idx === 0));
      dot.addEventListener("click", () => homeCarousel.move(idx, true));
      homeDots.append(dot);
    });
  }
  homeCarousel.reset();
}

let clockTimer = 0;
let clockStart = new Date();
let calendarDuration = [0, 0, 0];
let lastClockDay = "";
let previousParts = [];
const clockDigits = [...document.querySelectorAll("[data-clock]")];
const dayMs = 86_400_000;

function civilDate(year, month, day) {
  return new Date(Date.UTC(year, month, day));
}

function plusMonths(date, amount) {
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + amount;
  const lastDay = civilDate(year, month + 1, 0).getUTCDate();
  return civilDate(year, month, Math.min(date.getUTCDate(), lastDay));
}

function togetherDuration(start, today) {
  if (today < start) return null;
  let months = (today.getUTCFullYear() - start.getUTCFullYear()) * 12 + today.getUTCMonth() - start.getUTCMonth();
  if (plusMonths(start, months) > today) months -= 1;
  const days = Math.round((today - plusMonths(start, months)) / dayMs);
  return [Math.floor(months / 12), months % 12, days];
}

function ordinal(n) {
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
  return `${n}${["th", "st", "nd", "rd"][n % 10] || "th"}`;
}

function updateNextAnniversaryPill(now) {
  const pill = $("#next-anniversary-pill");
  if (!pill) return;
  const [startYear, aMonth, aDay] = (state.anniversary || DEFAULT_ANNIVERSARY).split("-").map(Number);
  const todayMid = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextAnniv = new Date(now.getFullYear(), aMonth - 1, aDay);
  if (nextAnniv < todayMid) nextAnniv = new Date(now.getFullYear() + 1, aMonth - 1, aDay);
  const daysLeft = Math.round((nextAnniv - todayMid) / dayMs);
  const nextNumber = nextAnniv.getFullYear() - startYear;
  if (nextNumber <= 0) {
    pill.textContent = "";
    return;
  }
  pill.textContent = daysLeft === 0
    ? `✦ Happy ${ordinal(nextNumber)} today!`
    : `✦ ${ordinal(nextNumber)} in ${daysLeft}d`;
}

function updateClock() {
  const now = new Date();
  const [year, month, day] = [now.getFullYear(), now.getMonth(), now.getDate()];
  const today = `${year}-${month}-${day}`;
  const elapsed = now >= clockStart;
  if (today !== lastClockDay) {
    lastClockDay = today;
    const start = civilDate(clockStart.getFullYear(), clockStart.getMonth(), clockStart.getDate());
    calendarDuration = togetherDuration(start, civilDate(year, month, day)) ?? [0, 0, 0];
    const summary = calendarDuration.map((value, index) => {
      const unit = ["year", "month", "day"][index];
      return `${value} ${unit}${value === 1 ? "" : "s"}`;
    }).join(", ");
    $("#timer-summary").textContent = elapsed ? `Together for ${summary}` : "Our anniversary is still ahead.";
    $("#home-title").innerHTML = elapsed ? "Together <em>for</em>" : "Together <em>in</em>";
    updateNextAnniversaryPill(now);
    ensureDailyHearts();
  }
  let values;
  if (elapsed) {
    values = [...calendarDuration, now.getHours(), now.getMinutes(), now.getSeconds()];
  } else {
    const remaining = clockStart - now;
    values = [
      0,
      0,
      Math.floor(remaining / dayMs),
      Math.floor(remaining / 3_600_000) % 24,
      Math.floor(remaining / 60_000) % 60,
      Math.floor(remaining / 1000) % 60
    ];
  }
  clockDigits.forEach((drum, index) => {
    const nextStr = String(values[index]).padStart(2, "0");
    if (previousParts[index] === values[index]) return;
    const current = drum.querySelector("strong:not(.is-leaving)");
    if (!previousParts.length || motion.matches || !current) {
      drum.replaceChildren(element("strong", "", nextStr));
      return;
    }
    current.classList.remove("is-entering");
    current.classList.add("is-leaving");
    const leaving = current;
    const removeLeaving = () => leaving.remove();
    leaving.addEventListener("animationend", removeLeaving, { once: true });
    setTimeout(removeLeaving, 420);

    const incoming = element("strong", "is-entering", nextStr);
    drum.append(incoming);
  });

  const clockEl = $("#relationship-clock");
  if (clockEl) {
    const sec = values[5];
    const pct = `${((sec / 59) * 100).toFixed(2)}%`;
    if (previousParts.length && previousParts[5] > sec) {
      clockEl.classList.add("is-resetting");
      clockEl.style.setProperty("--sec-progress", pct);
      void clockEl.offsetWidth;
      clockEl.classList.remove("is-resetting");
    } else {
      clockEl.style.setProperty("--sec-progress", pct);
    }
  }
  previousParts = values;
}

function renderHeartScore(bumpingOwner = null) {
  const hearts = state.hearts ?? { sajid: 0, flaka: 0 };
  const sCount = Number(hearts.sajid) || 0;
  const fCount = Number(hearts.flaka) || 0;
  const sEl = $("#heart-count-sajid");
  const fEl = $("#heart-count-flaka");
  if (!sEl || !fEl) return;
  sEl.textContent = sCount.toLocaleString("en-GB");
  fEl.textContent = fCount.toLocaleString("en-GB");
  const sSide = $("#heart-side-sajid");
  const fSide = $("#heart-side-flaka");
  sSide?.classList.toggle("is-leading", sCount > fCount);
  fSide?.classList.toggle("is-leading", fCount > sCount);

  const streakPill = $("#heart-streak-pill");
  if (streakPill) {
    const stats = state.heartStats;
    const sWins = Number(stats?.sajidWins) || 0;
    const fWins = Number(stats?.flakaWins) || 0;
    const streak = Number(stats?.streakDays) || 0;
    const parts = [];
    if (streak >= 2) parts.push(`${streak}-day streak`);
    if (sWins + fWins > 0) parts.push(`Days won · S ${sWins} – ${fWins} F`);
    if (parts.length) {
      streakPill.textContent = parts.join(" · ");
      streakPill.hidden = false;
    } else {
      streakPill.hidden = true;
    }
  }

  if (bumpingOwner && !motion.matches) {
    const targetSide = bumpingOwner === "flaka" ? fSide : sSide;
    if (targetSide) {
      targetSide.classList.remove("is-bumping");
      void targetSide.offsetWidth;
      targetSide.classList.add("is-bumping");
      setTimeout(() => targetSide.classList.remove("is-bumping"), 360);
    }
    const mid = $("#heart-score-mid");
    if (mid) {
      mid.classList.remove("is-beating");
      void mid.offsetWidth;
      mid.classList.add("is-beating");
      setTimeout(() => mid.classList.remove("is-beating"), 420);
    }
  }
}

function ensureDailyHearts() {
  const today = nowDate();
  if (state.heartsDay === today) return false;
  state.hearts = { sajid: 0, flaka: 0 };
  state.heartsDay = today;
  pendingHeartDelta = 0;
  clearTimeout(heartFlushTimer);
  heartFlushTimer = 0;
  renderHeartScore();
  if (database) {
    persist((latest) => ({
      ...latest,
      hearts: { sajid: 0, flaka: 0 },
      heartsDay: today
    })).catch(() => {});
  }
  return true;
}

let pendingHeartDelta = 0;
let heartFlushTimer = 0;
async function flushHeartTaps(useKeepalive = false) {
  clearTimeout(heartFlushTimer);
  heartFlushTimer = 0;
  if (!pendingHeartDelta || !cloudMode || !cloudUser) return;
  const delta = pendingHeartDelta;
  pendingHeartDelta = 0;
  try {
    const res = await apiFetch("/api/hearts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta }),
      keepalive: Boolean(useKeepalive)
    });
    if (res?.hearts) {
      const serverDay = res.heartsDay || nowDate();
      await persist((latest) => {
        const sameDay = latest.heartsDay === serverDay;
        return {
          ...latest,
          heartsDay: serverDay,
          heartStats: res.heartStats ?? latest.heartStats,
          hearts: sameDay
            ? {
                sajid: Math.max(Number(latest.hearts?.sajid) || 0, Number(res.hearts.sajid) || 0),
                flaka: Math.max(Number(latest.hearts?.flaka) || 0, Number(res.hearts.flaka) || 0)
              }
            : {
                sajid: Number(res.hearts.sajid) || 0,
                flaka: Number(res.hearts.flaka) || 0
              }
        };
      });
      renderHeartScore();
      if (heartsDialog?.open) renderHeartHistory();
    }
  } catch {
    pendingHeartDelta += delta;
  }
}

function recordHeartTap() {
  ensureDailyHearts();
  const today = nowDate();
  const who = currentUserKey();
  const prev = state.hearts ?? { sajid: 0, flaka: 0 };
  const next = {
    sajid: (Number(prev.sajid) || 0) + (who === "sajid" ? 1 : 0),
    flaka: (Number(prev.flaka) || 0) + (who === "flaka" ? 1 : 0)
  };
  state.hearts = next;
  state.heartsDay = today;
  renderHeartScore(who);
  if (database) {
    persist((latest) => {
      const cur = latest.heartsDay === today ? (latest.hearts ?? { sajid: 0, flaka: 0 }) : { sajid: 0, flaka: 0 };
      return {
        ...latest,
        heartsDay: today,
        hearts: {
          sajid: (Number(cur.sajid) || 0) + (who === "sajid" ? 1 : 0),
          flaka: (Number(cur.flaka) || 0) + (who === "flaka" ? 1 : 0)
        }
      };
    }).catch(() => {});
  }
  if (cloudMode && cloudUser) {
    pendingHeartDelta += 1;
    clearTimeout(heartFlushTimer);
    heartFlushTimer = setTimeout(() => flushHeartTaps(false), 600);
  }
}

function syncClock() {
  clearInterval(clockTimer);
  clockTimer = 0;
  if ($("#app-shell").hidden || $("#home").hidden || document.hidden) return;
  updateClock();
  clockTimer = setInterval(updateClock, 1000);
}

function refreshEntranceBackdrop() {
  const backdrop = $("#entrance-backdrop");
  const ref = state.coverPhoto ?? state.memories.find((m) => memoryPhotos(m).length)?.photos[0];
  const url = resolvePhotoSrc(ref, false);
  if (url) {
    backdrop.style.backgroundImage = `url("${url}")`;
    backdrop.classList.add("has-photo");
  } else {
    backdrop.style.backgroundImage = "";
    backdrop.classList.remove("has-photo");
  }
  $("#entrance-since").textContent = String(anniversaryStartYear());
}

function renderHeartHistory() {
  const grid = $("#hearts-summary-grid");
  const list = $("#hearts-history-list");
  if (!grid || !list) return;
  const stats = state.heartStats;
  const today = state.heartsDay || nowDate();
  const sToday = Number(state.hearts?.sajid) || 0;
  const fToday = Number(state.hearts?.flaka) || 0;
  const sWins = Number(stats?.sajidWins) || 0;
  const fWins = Number(stats?.flakaWins) || 0;
  const streak = Number(stats?.streakDays) || ((sToday + fToday > 0) ? 1 : 0);

  grid.replaceChildren();
  const cards = [
    ["is-sajid", String(sWins), "Sajid days won"],
    ["is-streak", `${streak}d`, "Active streak"],
    ["is-flaka", String(fWins), "Flaka days won"]
  ];
  for (const [cls, val, label] of cards) {
    const card = element("div", `hearts-stat-card ${cls}`);
    card.append(element("strong", "", val), element("small", "", label));
    grid.append(card);
  }

  const recentDays = Array.isArray(stats?.recentDays) && stats.recentDays.length
    ? stats.recentDays
    : [{ day: today, sajid: sToday, flaka: fToday }];

  list.replaceChildren();
  for (const row of recentDays) {
    const isToday = row.day === today;
    const s = isToday ? Math.max(Number(row.sajid) || 0, sToday) : (Number(row.sajid) || 0);
    const f = isToday ? Math.max(Number(row.flaka) || 0, fToday) : (Number(row.flaka) || 0);
    const item = element("div", `hearts-day-row${isToday ? " is-today" : ""}`);
    const labelWrap = element("span", "hearts-day-label");
    const [, mm, dd] = String(row.day || "").split("-").map(Number);
    const prettyDay = mm && dd ? `${dd} ${SHORT_MONTHS[mm - 1]}` : String(row.day);
    labelWrap.append(document.createTextNode(prettyDay));
    if (isToday) labelWrap.append(element("span", "today-pill", "Today"));

    const counts = element("span", "hearts-day-counts");
    counts.append(
      element("span", `is-sajid${s > f ? " is-winner" : ""}`, `S ${s.toLocaleString("en-GB")}`),
      element("span", `is-flaka${f > s ? " is-winner" : ""}`, `F ${f.toLocaleString("en-GB")}`)
    );
    item.append(labelWrap, counts);
    list.append(item);
  }
}

function openHeartHistory() {
  renderHeartHistory();
  openDialog(heartsDialog);
}

function refreshThrowbackPill() {
  const pill = $("#home-throwback");
  if (!pill) return;
  const now = new Date();
  const curYear = now.getFullYear();
  const curMonth = now.getMonth() + 1;
  const curDay = now.getDate();
  const curDoy = Math.round((new Date(curYear, curMonth - 1, curDay) - new Date(curYear, 0, 1)) / dayMs);

  let best = null;
  let bestScore = Infinity;
  let bestExact = false;

  for (const m of state.memories) {
    if (m.sample) continue;
    const [y, mo, d] = dateParts(m.date);
    if (!y || y >= curYear) continue;
    if (m.date.mode === "day" && mo && d) {
      const mDoy = Math.round((new Date(curYear, mo - 1, d) - new Date(curYear, 0, 1)) / dayMs);
      let diff = Math.abs(mDoy - curDoy);
      if (diff > 182) diff = 365 - diff;
      if (diff <= 10 && diff < bestScore) {
        best = m;
        bestScore = diff;
        bestExact = diff === 0;
      }
    } else if (m.date.mode === "month" && mo === curMonth) {
      if (12 < bestScore) {
        best = m;
        bestScore = 12;
        bestExact = false;
      }
    }
  }

  if (!best) {
    pill.hidden = true;
    delete pill.dataset.readMemory;
    return;
  }
  const yearsAgo = curYear - dateParts(best.date)[0];
  const whenText = bestExact
    ? `On this day · ${yearsAgo} ${yearsAgo === 1 ? "yr" : "yrs"} ago`
    : `${yearsAgo} ${yearsAgo === 1 ? "yr" : "yrs"} ago`;
  pill.replaceChildren(
    element("span", "home-throwback-spark", "✦"),
    element("span", "home-throwback-when", whenText),
    element("span", "home-throwback-title", best.title)
  );
  pill.dataset.readMemory = best.id;
  pill.hidden = false;
}

function refreshHome() {
  const [year, month, day] = (state.anniversary || DEFAULT_ANNIVERSARY).split("-").map(Number);
  clockStart = new Date(year, month - 1, day);
  lastClockDay = "";
  const date = $(".anniversary-date");
  date.dateTime = state.anniversary;
  date.textContent = dateLabel({ mode: "day", value: state.anniversary });
  const setupPrompt = $("#setup-prompt");
  if (setupPrompt) setupPrompt.hidden = Boolean(state.personalised);
  refreshEntranceBackdrop();
  refreshTogetherPhotos();
  updateClock();
  renderHeartScore();
  refreshThrowbackPill();
  refreshAnniversaryBanner();
}

/* ------------------------------------------------------------------
   Ephemeral Anniversary Banner (±3 Days Around Anniversary)
------------------------------------------------------------------ */

function refreshAnniversaryBanner() {
  const banner = $("#anniversary-banner");
  const now = new Date();
  const dismissedKey = `memories-sf-anniv-dismissed-${now.getFullYear()}`;
  if (sessionStorage.getItem(dismissedKey)) {
    banner.hidden = true;
    return;
  }
  const [startYear, aMonth, aDay] = (state.anniversary || DEFAULT_ANNIVERSARY).split("-").map(Number);
  const thisYearAnniv = new Date(now.getFullYear(), aMonth - 1, aDay);
  const diffDays = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - thisYearAnniv) / dayMs);
  if (Math.abs(diffDays) <= 3 && now.getFullYear() > startYear) {
    const yearsCount = now.getFullYear() - startYear;
    $("#anniversary-banner-title").textContent = diffDays === 0
      ? `Happy ${ordinal(yearsCount)} Anniversary`
      : `${yearsCount} years together`;
    $("#anniversary-banner-text").textContent = `Revisit your ${aDay} ${MONTHS[aMonth - 1]} moments across the years.`;
    banner.hidden = false;
  } else {
    banner.hidden = true;
  }
}

/* ------------------------------------------------------------------
   Year Chapters Timeline + Scroll Preservation + Year Index Sheet
------------------------------------------------------------------ */

const chaptersRail = $("#year-chapters");
let chapterScrollFrame = 0;
let isChapterGliding = false;
const glideHandles = new WeakMap();

function cancelGlide(el) {
  const active = glideHandles.get(el);
  if (!active) return;
  cancelAnimationFrame(active.raf);
  el.classList.remove("is-gliding");
  glideHandles.delete(el);
}

function glideScrollLeft(el, targetLeft, duration = 230, onDone = null) {
  cancelGlide(el);
  const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
  const goal = Math.max(0, Math.min(maxScroll, targetLeft));
  const start = el.scrollLeft;
  const delta = goal - start;
  if (Math.abs(delta) < 1 || duration <= 0 || motion.matches) {
    el.scrollLeft = goal;
    onDone?.();
    return;
  }
  el.classList.add("is-gliding");
  const t0 = performance.now();
  const handle = { raf: 0 };
  const step = (now) => {
    const t = Math.min(1, (now - t0) / duration);
    const eased = 1 - Math.pow(1 - t, 4);
    el.scrollLeft = start + delta * eased;
    if (t < 1) {
      handle.raf = requestAnimationFrame(step);
    } else {
      el.scrollLeft = goal;
      el.classList.remove("is-gliding");
      glideHandles.delete(el);
      onDone?.();
    }
  };
  glideHandles.set(el, handle);
  handle.raf = requestAnimationFrame(step);
}

function filteredMemories() {
  return [...state.memories]
    .sort((a, b) => sortValue(b) - sortValue(a))
    .filter((memory) => filter === "all" || memoryKind(memory) === filter);
}

function syncYearStripActive(animate = false) {
  const strip = $("#year-strip");
  if (!strip) return;
  let activePill = null;
  strip.querySelectorAll("[data-strip-year]").forEach((pill) => {
    const isCurrent = Number(pill.dataset.stripYear) === activeYear;
    pill.setAttribute("aria-selected", String(isCurrent));
    if (isCurrent) activePill = pill;
  });
  if (activePill && !$("#memories").hidden && strip.clientWidth) {
    const targetLeft = activePill.offsetLeft - (strip.clientWidth - activePill.offsetWidth) / 2;
    glideScrollLeft(strip, targetLeft, animate ? 380 : 0);
  }
}

function renderYearStrip(byYear) {
  const strip = $("#year-strip");
  if (!strip) return;
  strip.replaceChildren();
  for (const year of yearList) {
    const count = (byYear.get(year) ?? []).length;
    const pill = element("button", count ? "year-strip-pill" : "year-strip-pill is-empty");
    pill.type = "button";
    pill.setAttribute("role", "tab");
    pill.dataset.stripYear = String(year);
    pill.setAttribute("aria-selected", String(year === activeYear));
    pill.append(element("span", "", String(year)));
    if (count) pill.append(element("span", "year-strip-count", String(count)));
    strip.append(pill);
  }
}

function updateDockControls(animateStrip = false) {
  const index = yearList.indexOf(activeYear);
  $("#active-year-label").textContent = String(activeYear);
  const prevBtn = document.querySelector('[data-year-step="-1"]');
  const nextBtn = document.querySelector('[data-year-step="1"]');
  if (prevBtn) prevBtn.disabled = index <= 0;
  if (nextBtn) nextBtn.disabled = index < 0 || index >= yearList.length - 1;
  syncYearStripActive(animateStrip);
}

function addLetterCover(media, title) {
  const bg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  bg.setAttribute("class", "letter-hearts-bg");
  bg.setAttribute("viewBox", "0 0 360 200");
  bg.setAttribute("aria-hidden", "true");
  bg.innerHTML = `<g transform="translate(46 6) scale(6.4)"><path class="heart-a" stroke-width="0.28" d="M20.8 4.6a5 5 0 0 0-7.1 0L12 6.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 20.5l8.8-8.8a5 5 0 0 0 0-7.1Z"/></g>
  <g transform="translate(148 34) scale(5.4)"><path class="heart-b" stroke-width="0.3" d="M20.8 4.6a5 5 0 0 0-7.1 0L12 6.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 20.5l8.8-8.8a5 5 0 0 0 0-7.1Z"/></g>`;

  const label = element("span", "letter-cover-title", title);
  label.setAttribute("aria-hidden", "true");
  const heartMark = withIcon(element("span", "letter-cover-heart"), "heart");
  heartMark.setAttribute("aria-hidden", "true");
  media.classList.add("letter-art");
  media.append(bg, label, heartMark);
}

function authorToneClass(author) {
  if (author === "Sajid") return "author-sajid";
  if (author === "Flaka") return "author-flaka";
  return "author-both";
}

function renderMemoryCard(memory) {
  const photos = memoryPhotos(memory);
  const isPhoto = photos.length > 0;
  const authorCls = authorToneClass(memory.author);
  const button = element("button", `${isPhoto ? "memory-item has-photo" : "memory-item is-letter"} ${authorCls}`);
  button.type = "button";
  button.dataset.readMemory = memory.id;

  if (isPhoto) {
    const media = element("span", "memory-item-media");
    const img = displayImage(photos[0], "", "lazy", true);
    img.alt = memory.title;
    media.append(img);
    if (photos.length > 1) {
      const badge = element("span", "memory-badge");
      badge.append(withIcon(element("span"), "image"), document.createTextNode(String(photos.length)));
      media.append(badge);
    }
    if (memory.milestone) {
      const pill = withIcon(element("span", "milestone-pill"), "spark");
      pill.title = "Milestone";
      media.append(pill);
    }
    button.append(media);
  }

  const body = element("span", "memory-item-body");
  const metaRow = element("span", "memory-item-meta");
  const metaLeft = element("span", "memory-meta-left");
  if (!isPhoto) {
    metaLeft.append(withIcon(element("span"), memory.date.mode === "year" ? "spark" : "letter"));
  }
  const dateText = element("time", "", cardDateLabel(memory) + (memory.sample ? " · Sample" : ""));
  if (memory.date.mode === "day") dateText.dateTime = memory.date.value;
  metaLeft.append(dateText);

  const metaRight = element("span", "memory-meta-right");
  if (!isPhoto && memory.milestone) {
    const chip = withIcon(element("span", "letter-milestone-chip"), "spark");
    chip.title = "Milestone";
    metaRight.append(chip);
  }
  metaRight.append(element("span", "author-monogram", authorMonogram(memory.author)));
  metaRow.append(metaLeft, metaRight);

  const title = element("strong", "memory-item-title", memory.title);
  body.append(metaRow, title);

  if (memory.story) {
    body.append(element("span", "memory-item-excerpt", memory.story));
  }

  const place = placeFor(memory);
  const hasNote = Boolean(memory.partnerNote?.text);
  if (place || hasNote) {
    const footer = element("span", "memory-item-footer");
    if (place) footer.append(element("span", "memory-item-place", place.name));
    if (hasNote) {
      const noteCls = memory.partnerNote.author === "Sajid" ? "memory-note-tag is-sajid" : memory.partnerNote.author === "Flaka" ? "memory-note-tag is-flaka" : "memory-note-tag";
      footer.append(element("span", noteCls, `Note from ${memory.partnerNote.author}`));
    }
    body.append(footer);
  }

  button.append(body);
  return button;
}

function renderYearChapter(year, entries) {
  const section = element("section", "year-chapter");
  section.dataset.year = String(year);
  section.setAttribute("aria-label", `${year} memories`);

  const inner = element("div", "chapter-inner");
  const header = element("div", "chapter-header");
  header.append(
    element("h2", "chapter-year", String(year)),
    element("p", "chapter-meta", entries.length ? countLabel(entries.length) : "No memories yet")
  );
  inner.append(header);

  if (!entries.length) {
    const empty = element("div", "chapter-empty");
    empty.append(
      element("span", "chapter-empty-year", String(year)),
      element("p", "", filter === "all"
        ? `${year} is still blank. Remember a trip, a quiet dinner, or an ordinary afternoon?`
        : `No ${filter === "photo" ? "photo memories" : "letters"} saved in ${year} yet.`)
    );
    const addBtn = element("button", "primary", `+ Add a ${year} memory`);
    addBtn.type = "button";
    addBtn.dataset.addForYear = String(year);
    empty.append(addBtn);
    inner.append(empty);
  } else if (entries.length === 1) {
    const wrap = element("div", "chapter-hero");
    wrap.append(renderMemoryCard(entries[0]));
    inner.append(wrap);
  } else {
    // Group memories inside the year by Month / Season / Moments while preserving chronological order
    const groups = [];
    for (const memory of entries) {
      const label = groupLabel(memory.date);
      const last = groups[groups.length - 1];
      if (last && last.label === label) last.items.push(memory);
      else groups.push({ label, items: [memory] });
    }
    const hideSoleMomentsHeader = groups.length === 1 && groups[0].label === "Moments";
    for (const group of groups) {
      const box = element("div", "chapter-group");
      if (!hideSoleMomentsHeader) {
        box.append(element("h3", "chapter-group-label", group.label));
      }
      const photoCount = group.items.filter((m) => memoryPhotos(m).length > 0).length;
      const isPhotoHeavyDense = group.items.length >= 3 && photoCount >= Math.ceil(group.items.length * 0.6);
      const isLetterGroup = photoCount === 0;
      const gridClass = isPhotoHeavyDense
        ? "chapter-cards dense-grid"
        : isLetterGroup
          ? "chapter-cards journal-grid"
          : "chapter-cards";
      const cards = element("div", gridClass);
      for (const memory of group.items) cards.append(renderMemoryCard(memory));
      box.append(cards);
      inner.append(box);
    }
  }

  section.addEventListener("scroll", () => {
    yearScrollOffsets.set(year, section.scrollTop);
  }, { passive: true });

  section.append(inner);
  return section;
}

let yearCountsByYear = new Map();
let suppressStripClickUntil = 0;

function scrollToYear(year, animate = true, fromScrub = false) {
  const nextIndex = yearList.indexOf(Number(year));
  if (nextIndex < 0) return;
  if (chapterScrollFrame) {
    cancelAnimationFrame(chapterScrollFrame);
    chapterScrollFrame = 0;
  }
  const prevIndex = yearList.indexOf(activeYear);
  const width = chaptersRail.clientWidth;
  activeYear = yearList[nextIndex];
  updateDockControls(animate || fromScrub);
  if (!width) return;

  const targetLeft = nextIndex * width;
  const targetChapter = chaptersRail.children[nextIndex];
  if (!animate || motion.matches) {
    cancelGlide(chaptersRail);
    isChapterGliding = true;
    chaptersRail.scrollLeft = targetLeft;
    requestAnimationFrame(() => { isChapterGliding = false; });
    if (fromScrub && targetChapter && prevIndex !== nextIndex) {
      const inner = targetChapter.querySelector(".chapter-inner");
      if (inner) {
        const dir = prevIndex >= 0 && nextIndex < prevIndex ? -1 : 1;
        inner.getAnimations().forEach((a) => a.cancel());
        inner.animate(
          [
            { opacity: 0.82, transform: `translate3d(${dir * 10}px, 0, 0)` },
            { opacity: 1, transform: "translate3d(0, 0, 0)" }
          ],
          { duration: 150, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
        );
      }
    }
    return;
  }

  const distance = prevIndex >= 0 ? Math.abs(nextIndex - prevIndex) : 0;
  if (distance === 0 && Math.abs(chaptersRail.scrollLeft - targetLeft) < 2) return;
  if (distance === 1) {
    isChapterGliding = true;
    glideScrollLeft(chaptersRail, targetLeft, 340, () => {
      requestAnimationFrame(() => { isChapterGliding = false; });
    });
    return;
  }

  // Multi-year jump: snap cleanly and glide the incoming chapter with zero card pop/flash
  cancelGlide(chaptersRail);
  isChapterGliding = true;
  chaptersRail.scrollLeft = targetLeft;
  const direction = prevIndex >= 0 && nextIndex < prevIndex ? -1 : 1;
  const incoming = targetChapter?.querySelector(".chapter-inner");
  if (incoming) {
    incoming.getAnimations().forEach((a) => a.cancel());
    incoming.animate(
      [
        { opacity: 0.36, transform: `translate3d(${direction * 22}px, 0, 0)` },
        { opacity: 1, transform: "translate3d(0, 0, 0)" }
      ],
      { duration: 280, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }
    );
  }
  requestAnimationFrame(() => { isChapterGliding = false; });
}

function renderTimeline(targetYear = activeYear, targetMemoryId = null) {
  // Capture current vertical offsets before rebuilding
  for (const chapter of chaptersRail.children) {
    const y = Number(chapter.dataset.year);
    if (y) yearScrollOffsets.set(y, chapter.scrollTop);
  }

  yearList = allVaultYears();
  if (!yearList.includes(Number(targetYear))) {
    targetYear = defaultTimelineYear();
  }
  activeYear = Number(targetYear);

  const visible = filteredMemories();
  const byYear = new Map(yearList.map((y) => [y, []]));
  for (const memory of visible) {
    const y = dateParts(memory.date)[0];
    if (byYear.has(y)) byYear.get(y).push(memory);
  }
  yearCountsByYear = new Map(yearList.map((y) => [y, (byYear.get(y) ?? []).length]));

  renderYearStrip(byYear);
  chaptersRail.replaceChildren(...yearList.map((year) => renderYearChapter(year, byYear.get(year))));
  slideChoice($("#memory-filters"), [...document.querySelectorAll("[data-filter]")], filter, "filter");

  // Restore saved per-year vertical scroll offsets
  for (const chapter of chaptersRail.children) {
    const y = Number(chapter.dataset.year);
    const savedOffset = yearScrollOffsets.get(y);
    if (savedOffset) chapter.scrollTop = savedOffset;
  }

  updateDockControls(false);
  requestAnimationFrame(() => {
    scrollToYear(activeYear, false);
    if (targetMemoryId) {
      const card = chaptersRail.querySelector(`[data-read-memory="${CSS.escape(targetMemoryId)}"]`);
      card?.scrollIntoView({ block: "center", behavior: motion.matches ? "instant" : "smooth" });
    }
  });
}

// iOS Photos-style continuous bottom year scrubber (slide finger/pointer smoothly across all years)
(() => {
  const dock = $("#year-scrubber-dock");
  const strip = $("#year-strip");
  const bubble = $("#year-scrub-bubble");
  const bubbleYear = $("#year-scrub-bubble-year");
  const bubbleCount = $("#year-scrub-bubble-count");
  if (!dock || !strip || !bubble) return;

  let activePointerId = null;
  let startX = 0;
  let dragging = false;
  let lastYear = null;

  function applyWaveScale(centerIdx) {
    const pills = strip.querySelectorAll("[data-strip-year]");
    pills.forEach((pill, i) => {
      if (centerIdx < 0) {
        pill.style.removeProperty("--pill-scale");
        pill.style.removeProperty("--pill-lift");
      } else {
        const dist = Math.abs(i - centerIdx);
        const scale = dist === 0 ? 1.15 : dist === 1 ? 1.06 : 0.96;
        const lift = dist === 0 ? "-3px" : dist === 1 ? "-1px" : "0px";
        pill.style.setProperty("--pill-scale", String(scale));
        pill.style.setProperty("--pill-lift", lift);
      }
    });
  }

  let tickTimer = 0;
  function scrubAtClientX(clientX) {
    if (!yearList.length) return;
    const rect = dock.getBoundingClientRect();
    const pad = 16;
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left - pad) / Math.max(1, rect.width - pad * 2)));
    const idx = Math.round(ratio * (yearList.length - 1));
    const year = yearList[idx];

    const relX = Math.max(58, Math.min(rect.width - 58, clientX - rect.left));
    bubble.style.left = `${relX}px`;
    bubbleYear.textContent = String(year);
    const cnt = yearCountsByYear.get(year) ?? 0;
    bubbleCount.textContent = cnt ? countLabel(cnt) : "Empty";
    bubble.hidden = false;
    bubble.classList.add("is-visible");
    applyWaveScale(idx);

    if (year !== lastYear) {
      lastYear = year;
      hasUserNavigatedYear = true;
      triggerHaptic();
      bubble.classList.add("is-tick");
      clearTimeout(tickTimer);
      tickTimer = setTimeout(() => bubble.classList.remove("is-tick"), 140);
      scrollToYear(year, false, true);
    }
  }

  function endScrub() {
    if (activePointerId === null) return;
    const wasDragging = dragging;
    activePointerId = null;
    dragging = false;
    lastYear = null;
    dock.classList.remove("is-scrubbing");
    bubble.classList.remove("is-visible");
    setTimeout(() => { if (!dragging) bubble.hidden = true; }, 160);
    applyWaveScale(-1);
    if (wasDragging) {
      suppressStripClickUntil = Date.now() + 260;
      syncYearStripActive(true);
    }
  }

  dock.addEventListener("pointerdown", (event) => {
    if (event.button && event.button !== 0) return;
    cancelGlide(strip);
    activePointerId = event.pointerId;
    startX = event.clientX;
    dragging = false;
    lastYear = activeYear;
  });

  window.addEventListener("pointermove", (event) => {
    if (event.pointerId !== activePointerId) return;
    if (!dragging && Math.abs(event.clientX - startX) >= 7) {
      dragging = true;
      dock.classList.add("is-scrubbing");
      try { dock.setPointerCapture(event.pointerId); } catch {}
    }
    if (dragging) {
      event.preventDefault();
      scrubAtClientX(event.clientX);
    }
  });

  window.addEventListener("pointerup", (event) => {
    if (event.pointerId === activePointerId) endScrub();
  });
  window.addEventListener("pointercancel", (event) => {
    if (event.pointerId === activePointerId) endScrub();
  });
})();

chaptersRail.addEventListener("pointerdown", () => {
  cancelGlide(chaptersRail);
  isChapterGliding = false;
}, { passive: true });

chaptersRail.addEventListener("scroll", () => {
  if (isChapterGliding || chapterScrollFrame) return;
  chapterScrollFrame = requestAnimationFrame(() => {
    chapterScrollFrame = 0;
    if (isChapterGliding) return;
    const width = chaptersRail.clientWidth;
    if (!width || !yearList.length) return;
    const index = Math.max(0, Math.min(yearList.length - 1, Math.round(chaptersRail.scrollLeft / width)));
    if (yearList[index] !== activeYear) {
      activeYear = yearList[index];
      hasUserNavigatedYear = true;
      updateDockControls(true);
    }
  });
}, { passive: true });

chaptersRail.addEventListener("keydown", (event) => {
  const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
  if (!step || event.metaKey || event.altKey || event.ctrlKey) return;
  event.preventDefault();
  const next = yearList[yearList.indexOf(activeYear) + step];
  if (next) {
    hasUserNavigatedYear = true;
    scrollToYear(next, true);
  }
});

new ResizeObserver(() => {
  if (!$("#memories").hidden && yearList.length) scrollToYear(activeYear, false);
}).observe(chaptersRail);

function openYearIndex() {
  const visible = filteredMemories();
  const byYear = new Map(yearList.map((y) => [y, []]));
  for (const m of visible) {
    const y = dateParts(m.date)[0];
    if (byYear.has(y)) byYear.get(y).push(m);
  }
  const totalMemories = visible.length;
  $("#years-summary").textContent = `${countLabel(totalMemories)} across ${yearList.length} years`;
  $("#surprise-memory").hidden = totalMemories === 0;

  const grid = $("#year-grid");
  grid.replaceChildren();
  for (const year of yearList) {
    const entries = byYear.get(year) ?? [];
    const tile = element("button", "year-tile");
    tile.type = "button";
    tile.dataset.jumpYear = String(year);
    if (year === activeYear) tile.setAttribute("aria-current", "true");

    const coverEntry = entries.find((m) => memoryPhotos(m).length);
    if (coverEntry) {
      tile.classList.add("has-photo");
      tile.append(displayImage(memoryPhotos(coverEntry)[0], "year-tile-bg", "lazy", true));
    } else if (entries.length) {
      tile.classList.add("has-memories");
    } else {
      tile.classList.add("is-empty");
    }
    if (entries.some((m) => m.milestone || isAnniversaryMemory(m))) {
      tile.append(element("span", "year-tile-dot"));
    }
    const content = element("span", "year-tile-content");
    content.append(
      element("strong", "", String(year)),
      element("small", "", entries.length ? countLabel(entries.length) : "Empty")
    );
    tile.append(content);
    grid.append(tile);
  }
  openDialog(yearsDialog);
}

/* ------------------------------------------------------------------
   Quiet Search Sheet
------------------------------------------------------------------ */

function renderSearchResults() {
  const query = $("#search-input").value.trim().toLowerCase();
  const matches = [...state.memories]
    .sort((a, b) => sortValue(b) - sortValue(a))
    .filter((memory) => {
      if (searchChip === "milestone" && !memory.milestone) return false;
      if (searchChip === "anniversary" && !isAnniversaryMemory(memory)) return false;
      if (searchChip === "letter" && memoryKind(memory) !== "letter") return false;
      if (!query) return true;
      const placeName = placeFor(memory)?.name ?? "";
      const captionText = Object.values(memory.captions || {}).join(" ");
      const haystack = [
        memory.title,
        memory.story,
        captionText,
        memory.partnerNote?.text ?? "",
        memory.author,
        dateLabel(memory.date),
        placeName
      ].join(" ").toLowerCase();
      return haystack.includes(query);
    });

  const list = $("#search-results");
  list.replaceChildren();
  if (!matches.length) {
    list.append(element("p", "settings-note", "No matching memories found."));
    return;
  }
  for (const memory of matches) {
    const row = element("button", "place-row");
    row.type = "button";
    row.dataset.searchMemory = memory.id;
    const photos = memoryPhotos(memory);
    const thumb = photos.length ? displayImage(photos[0], "", "lazy", true) : withIcon(element("span"), "letter");
    const copy = element("span");
    const place = placeFor(memory);
    const details = [dateLabel(memory.date), place?.name, memory.author].filter(Boolean).join(" · ");
    copy.append(element("strong", "", memory.title), element("small", "", details));
    row.append(thumb, copy);
    list.append(row);
  }
}

function openSearch(initialChip = "all") {
  searchChip = initialChip;
  $("#search-input").value = "";
  document.querySelectorAll("[data-search-chip]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.searchChip === searchChip));
  });
  renderSearchResults();
  openDialog(searchDialog, $("#search-input"));
}

/* ------------------------------------------------------------------
   New Memories Notifications (Topbar Bell + Activity Sheet)
------------------------------------------------------------------ */

const NOTIFICATIONS_PAUSED = false;
const ACTIVITY_BASELINE_MS = Date.parse("2026-11-29T12:05:00Z");
let activityFilter = "all";
let activitySessionCutoff = 0;

function activitySeenKey() {
  return `memories-sf-activity-seen-${currentUserKey()}`;
}

function activityClearedKey() {
  return `memories-sf-activity-cleared-${currentUserKey()}`;
}

function getActivityClearedMs() {
  try {
    const raw = localStorage.getItem(activityClearedKey());
    if (raw) {
      const ms = new Date(raw).getTime();
      if (Number.isFinite(ms)) return Math.max(ACTIVITY_BASELINE_MS, ms);
    }
  } catch {}
  return ACTIVITY_BASELINE_MS;
}

function getActivitySeenMs() {
  const clearedMs = getActivityClearedMs();
  try {
    const raw = localStorage.getItem(activitySeenKey());
    if (raw) {
      const ms = new Date(raw).getTime();
      if (Number.isFinite(ms)) return Math.max(ms, clearedMs);
    }
  } catch {}
  return clearedMs;
}

function memoryActivityTimeMs(memory) {
  const raw = memory.updatedAt || memory.createdAt;
  if (!raw) return 0;
  const ms = new Date(raw).getTime();
  return Number.isFinite(ms) ? ms : 0;
}

function relativeTimeLabel(ms) {
  if (!ms) return "";
  const diff = Math.max(0, Date.now() - ms);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  const d = new Date(ms);
  return `${d.getDate()} ${SHORT_MONTHS[d.getMonth()]}`;
}

function refreshActivityBadge() {
  const badge = $("#activity-badge");
  if (!badge) return;
  if (NOTIFICATIONS_PAUSED) {
    badge.textContent = "";
    badge.hidden = true;
    return;
  }
  const cutoff = getActivitySeenMs();
  const unread = state.memories.filter((m) => !m.sample && memoryActivityTimeMs(m) > cutoff).length;
  if (unread > 0) {
    badge.textContent = unread > 9 ? "9+" : String(unread);
    badge.hidden = false;
  } else {
    badge.textContent = "";
    badge.hidden = true;
  }
}

function renderActivityList() {
  const list = $("#activity-list");
  if (!list) return;
  const clearBtn = $("#clear-activity-btn");
  if (NOTIFICATIONS_PAUSED) {
    if (clearBtn) clearBtn.hidden = true;
    list.replaceChildren();
    const wrap = element("div", "activity-empty-wrap");
    wrap.append(element("p", "settings-note", "All caught up. Notifications are paused until you’re ready to turn them on."));
    list.append(wrap);
    return;
  }
  const clearedMs = getActivityClearedMs();
  const items = state.memories
    .filter((m) => !m.sample)
    .filter((m) => memoryActivityTimeMs(m) > clearedMs)
    .filter((m) => {
      if (activityFilter === "sajid") return m.author === "Sajid" || m.partnerNote?.author === "Sajid";
      if (activityFilter === "flaka") return m.author === "Flaka" || m.partnerNote?.author === "Flaka";
      return true;
    })
    .sort((a, b) => {
      const tb = memoryActivityTimeMs(b);
      const ta = memoryActivityTimeMs(a);
      if (tb !== ta) return tb - ta;
      return sortValue(b) - sortValue(a);
    })
    .slice(0, 30);

  if (clearBtn) clearBtn.hidden = items.length === 0;

  list.replaceChildren();
  if (!items.length) {
    const wrap = element("div", "activity-empty-wrap");
    wrap.append(element("p", "settings-note", "All caught up. New memories will appear here."));
    list.append(wrap);
    return;
  }

  for (const memory of items) {
    const ts = memoryActivityTimeMs(memory);
    const isUnread = ts > activitySessionCutoff;
    const authorCls = authorToneClass(memory.author);
    const row = element("button", `place-row activity-row ${authorCls}${isUnread ? " is-unread" : ""}`);
    row.type = "button";
    row.dataset.activityMemory = memory.id;

    const photos = memoryPhotos(memory);
    let avatar;
    if (photos.length) {
      avatar = displayImage(photos[0], "", "lazy", true);
    } else {
      const avCls = memory.author === "Sajid"
        ? "activity-avatar is-sajid"
        : memory.author === "Flaka"
          ? "activity-avatar is-flaka"
          : "activity-avatar";
      avatar = element("span", avCls, authorMonogram(memory.author));
    }

    const copy = element("span");
    const titleLine = element("span", "activity-title-line");
    titleLine.append(element("strong", "", memory.title));
    if (isUnread) titleLine.append(element("span", "activity-new-pill", "New"));

    const createdMs = memory.createdAt ? new Date(memory.createdAt).getTime() : 0;
    const updatedMs = memory.updatedAt ? new Date(memory.updatedAt).getTime() : 0;
    const wasEdited = createdMs > 0 && updatedMs - createdMs > 60000;
    const verb = wasEdited ? "Updated" : "Added";
    const parts = [
      `${verb} by ${memory.author}`,
      ts ? relativeTimeLabel(ts) : dateLabel(memory.date),
      ts ? String(dateParts(memory.date)[0]) : null,
      memory.partnerNote?.text ? `+ ${memory.partnerNote.author}’s note` : null
    ].filter(Boolean);

    copy.append(titleLine, element("small", "", parts.join(" · ")));
    row.append(avatar, copy);
    list.append(row);
  }
}

function openActivity() {
  activityFilter = "all";
  activitySessionCutoff = getActivitySeenMs();
  try { localStorage.setItem(activitySeenKey(), new Date().toISOString()); } catch {}
  refreshActivityBadge();
  document.querySelectorAll("[data-activity-filter]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.activityFilter === activityFilter));
  });
  renderActivityList();
  openDialog(activityDialog);
}

function clearActivityNotifications() {
  const nowIso = new Date().toISOString();
  activitySessionCutoff = Date.now();
  try {
    localStorage.setItem(activityClearedKey(), nowIso);
    localStorage.setItem(activitySeenKey(), nowIso);
  } catch {}
  refreshActivityBadge();
  renderActivityList();
  notify("Notifications cleared");
}

/* ------------------------------------------------------------------
   Story Reader + Swipe-Down Dismiss + Tap-to-Zoom + Partner Note
------------------------------------------------------------------ */

function partnerFor(author) {
  if (author === "Sajid") return "Flaka";
  if (author === "Flaka") return "Sajid";
  return state.author || "Flaka";
}

function renderPartnerNote(memory) {
  const display = $("#partner-note-display");
  const addBtn = $("#add-partner-note");
  const noteForm = $("#partner-note-form");
  noteForm.hidden = true;

  if (memory.partnerNote?.text) {
    $("#partner-note-text").textContent = memory.partnerNote.text;
    $("#partner-note-author").textContent = `— ${memory.partnerNote.author}`;
    display.hidden = false;
    addBtn.textContent = `Edit ${memory.partnerNote.author}’s note`;
  } else {
    display.hidden = true;
    addBtn.textContent = `Add ${partnerFor(memory.author)}’s side of this memory`;
  }
  addBtn.hidden = false;
}

function openMemory(id) {
  const memory = state.memories.find((entry) => entry.id === id);
  if (!memory) return;
  selectedMemory = memory;
  const photos = memoryPhotos(memory);
  const place = placeFor(memory);
  const parts = [dateLabel(memory.date)];
  if (place) parts.push(place.name);
  if (memory.milestone) parts.push("Milestone");
  if (memory.sample) parts.push("Sample");
  $("#memory-date").textContent = parts.join(" · ");
  $("#memory-title").textContent = memory.title;
  $("#memory-story").textContent = memory.story;
  $("#memory-story").hidden = !memory.story;
  $("#memory-author").textContent = `— ${memory.author}`;

  const media = $("#reader-media");
  media.replaceChildren();
  media.classList.remove("letter-art");
  reader.classList.toggle("letter-reader", !photos.length);
  if (photos.length) renderGallery(media, memory, photos);
  else addLetterCover(media, memory.title);
  renderPartnerNote(memory);

  readerInner.style.transform = "";
  readerInner.style.opacity = "";
  openDialog(reader);
}

function renderGallery(media, memory, photos) {
  const track = element("div", "photo-track");
  track.tabIndex = 0;
  track.setAttribute("role", "region");
  track.setAttribute("aria-label", "Memory photos");
  photos.forEach((ref, index) => {
    const frame = element("div", "gallery-frame");
    const image = displayImage(ref, "", "eager", false);
    image.alt = `Photo ${index + 1} for ${memory.title}`;
    image.addEventListener("click", () => image.classList.toggle("zoomed"));
    frame.append(image);
    track.append(frame);
  });
  media.append(track);

  const captionEl = element("p", "gallery-caption");
  captionEl.hidden = true;
  media.append(captionEl);

  const controls = element("div", "gallery-controls");
  const previous = withIcon(element("button", "icon-button"), "chevron-left");
  const next = withIcon(element("button", "icon-button"), "chevron-right");
  for (const [button, label] of [[previous, "Previous photo"], [next, "Next photo"]]) {
    button.type = "button";
    button.setAttribute("aria-label", label);
  }
  const position = element("span", "gallery-position");
  position.setAttribute("aria-live", "polite");
  const strip = element("div", "gallery-strip");
  const thumbnails = photos.map((ref, index) => {
    const thumbnail = element("button", "gallery-thumb");
    thumbnail.type = "button";
    thumbnail.setAttribute("aria-label", `Show photo ${index + 1}`);
    thumbnail.append(displayImage(ref, "", "lazy", true));
    thumbnail.addEventListener("click", () => goTo(index));
    strip.append(thumbnail);
    return thumbnail;
  });

  let activePhoto = -1;
  function select(index) {
    if (index === activePhoto || !thumbnails[index]) return;
    activePhoto = index;
    position.textContent = `${index + 1} / ${photos.length}`;
    previous.disabled = index === 0;
    next.disabled = index === photos.length - 1;
    thumbnails.forEach((thumbnail, number) => thumbnail.setAttribute("aria-current", String(index === number)));
    const cap = String(memory.captions?.[photos[index]] || "").trim();
    captionEl.textContent = cap;
    captionEl.hidden = !cap;
  }

  function goTo(index, animate = true) {
    if (!thumbnails[index]) return;
    track.scrollTo({ left: index * track.clientWidth, behavior: animate && !motion.matches ? "smooth" : "instant" });
  }

  track.addEventListener("scroll", () => {
    if (track.clientWidth) select(Math.round(track.scrollLeft / track.clientWidth));
  }, { passive: true });
  track.addEventListener("keydown", (event) => {
    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if (!direction) return;
    event.preventDefault();
    goTo(activePhoto + direction);
  });
  previous.addEventListener("click", () => goTo(activePhoto - 1));
  next.addEventListener("click", () => goTo(activePhoto + 1));

  let viewportWidth = 0;
  const resize = new ResizeObserver(() => {
    const width = track.clientWidth;
    if (width && width !== viewportWidth) goTo(Math.max(0, activePhoto), false);
    viewportWidth = width;
  });
  resize.observe(track);
  reader.addEventListener("close", () => resize.disconnect(), { once: true });

  controls.append(previous, position, next);
  controls.hidden = photos.length === 1;
  strip.hidden = photos.length === 1;
  media.append(controls, strip);
  select(0);
}

// Swipe-down gesture to dismiss Story Reader
(() => {
  let startX = 0;
  let startY = 0;
  let pulling = false;
  let lockedHorizontal = false;
  let currentDy = 0;

  readerInner.addEventListener("touchstart", (event) => {
    if (event.touches.length !== 1 || reader.scrollTop > 2) return;
    if (event.target.closest("textarea, input")) return;
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
    pulling = false;
    lockedHorizontal = false;
    currentDy = 0;
  }, { passive: true });

  readerInner.addEventListener("touchmove", (event) => {
    if (lockedHorizontal || event.touches.length !== 1 || reader.scrollTop > 2) return;
    const dx = event.touches[0].clientX - startX;
    const dy = event.touches[0].clientY - startY;
    if (!pulling) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
        lockedHorizontal = true;
        return;
      }
      if (dy > 12 && dy > Math.abs(dx) * 1.25) {
        pulling = true;
        readerInner.classList.add("dragging");
      } else {
        return;
      }
    }
    currentDy = Math.max(0, dy);
    readerInner.style.transform = `translateY(${currentDy * 0.72}px)`;
    readerInner.style.opacity = String(Math.max(0.45, 1 - currentDy / 420));
  }, { passive: true });

  readerInner.addEventListener("touchend", () => {
    if (!pulling) return;
    readerInner.classList.remove("dragging");
    if (currentDy > 95) {
      reader.close();
    }
    readerInner.style.transform = "";
    readerInner.style.opacity = "";
    pulling = false;
    currentDy = 0;
  });
})();

/* ------------------------------------------------------------------
   Streamlined Single-Screen Memory Composer + EXIF + Draft Recovery
------------------------------------------------------------------ */

function nowDate() {
  const today = new Date();
  return [today.getFullYear(), today.getMonth() + 1, today.getDate()]
    .map((part) => String(part).padStart(2, "0")).join("-");
}

function selectable(label, value, entries) {
  const select = element("select");
  select.setAttribute("aria-label", label);
  for (const [key, name] of entries) select.append(new Option(name, key));
  select.value = String(value);
  return select;
}

function renderSeasonPills(selectedSeason) {
  const container = $("#season-pills");
  container.replaceChildren();
  for (const season of SEASON_NAMES) {
    const btn = element("button", "chip", season);
    btn.type = "button";
    btn.dataset.pickSeason = season;
    btn.setAttribute("aria-pressed", String(season === selectedSeason));
    container.append(btn);
  }
}

function renderDateFields(date) {
  const fields = $("#date-fields");
  const seasonPills = $("#season-pills");
  fields.replaceChildren();
  seasonPills.hidden = date.mode !== "season";

  const years = allVaultYears();
  if (date.mode === "day") {
    const input = element("input");
    input.type = "date";
    input.setAttribute("aria-label", "Exact date");
    input.required = true;
    input.min = `${years[years.length - 1]}-01-01`;
    input.max = `${CURRENT_YEAR}-12-31`;
    input.value = date.value || "";
    fields.append(input);
    return;
  }

  fields.append(selectable("Year", date.year || activeYear, years.map((y) => [y, y])));
  if (date.mode === "month") {
    fields.append(selectable("Month", date.month || 1, MONTHS.map((m, i) => [i + 1, m])));
  }
  if (date.mode === "season") {
    const currentSeason = date.season || "Summer";
    const hiddenSeason = element("input");
    hiddenSeason.type = "hidden";
    hiddenSeason.value = currentSeason;
    fields.append(hiddenSeason);
    renderSeasonPills(currentSeason);
  }
}

function editorDate(mode) {
  const [first, second] = $("#date-fields").children;
  if (mode === "day") return { mode, value: first.value };
  const date = { mode, year: Number(first.value) };
  if (mode === "month") date.month = Number(second.value);
  if (mode === "season") date.season = second.value || "Summer";
  return date;
}

function saveEditorDraft() {
  if (editingId) return;
  try {
    sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({
      title: $("#memory-input-title").value,
      story: $("#memory-input-story").value,
      letterDraft,
      precision: form.elements.precision.value
    }));
  } catch {}
}

function clearEditorDraft() {
  try { sessionStorage.removeItem(DRAFT_STORAGE_KEY); } catch {}
}

function renderEditorFormat() {
  slideChoice($("#format-switch"), [...document.querySelectorAll("[data-format]")], letterDraft ? "letter" : "photo", "format");
  $("#letter-intro").hidden = !letterDraft;
  $("#photo-section").hidden = false;
  const pickerLabel = $("#photo-picker-label");
  if (pickerLabel) {
    pickerLabel.textContent = letterDraft
      ? "Add a photo (turns this into a photo memory)"
      : "Add photos (up to 6)";
  }
  $("#story-label").textContent = letterDraft ? "Your letter" : "Story";
  $("#story-optional").hidden = letterDraft;
  $("#memory-input-story").required = letterDraft;
  $("#memory-input-story").placeholder = letterDraft ? "Dear…" : "What made it worth keeping?";
  renderDraftPhotos();
}

function syncSelectedPhotoCaptionUI() {
  const bar = $("#photo-caption-bar");
  const label = $("#photo-caption-label");
  const input = $("#photo-caption-input");
  const coverBtn = $("#make-cover-photo-btn");
  if (!bar || !input) return;
  if (!draftPhotos.length) {
    bar.hidden = true;
    input.value = "";
    return;
  }
  selectedPhotoIndex = Math.max(0, Math.min(draftPhotos.length - 1, selectedPhotoIndex));
  const ref = draftPhotos[selectedPhotoIndex];
  bar.hidden = false;
  if (label) {
    label.textContent = selectedPhotoIndex === 0
      ? (draftPhotos.length > 1 ? "Cover photo caption" : "Photo caption")
      : `Photo ${selectedPhotoIndex + 1} caption`;
  }
  if (coverBtn) coverBtn.hidden = selectedPhotoIndex === 0 || draftPhotos.length < 2;
  if (document.activeElement !== input) {
    input.value = draftCaptions[ref] || "";
  }
}

function renderDraftPhotos() {
  const container = $("#photo-list");
  container.replaceChildren();
  if (selectedPhotoIndex >= draftPhotos.length) {
    selectedPhotoIndex = Math.max(0, draftPhotos.length - 1);
  }
  draftPhotos.forEach((ref, index) => {
    const classes = ["photo-thumb"];
    if (index === 0) classes.push("is-cover");
    if (index === selectedPhotoIndex) classes.push("is-selected");
    const thumb = element("div", classes.join(" "));
    const selectBtn = element("button", "photo-thumb-btn");
    selectBtn.type = "button";
    selectBtn.setAttribute("aria-label", index === 0 ? "Select cover photo" : `Select photo ${index + 1}`);
    selectBtn.append(displayImage(ref, "", "eager", true));
    selectBtn.addEventListener("click", () => {
      if (photoTask || busy) return;
      selectedPhotoIndex = index;
      renderDraftPhotos();
    });

    const remove = withIcon(element("button", "photo-remove"), "close");
    remove.type = "button";
    remove.setAttribute("aria-label", `Remove photo ${index + 1}`);
    remove.addEventListener("click", () => {
      if (photoTask || busy) return;
      const [removed] = draftPhotos.splice(index, 1);
      if (removed && !draftPhotos.includes(removed)) delete draftCaptions[removed];
      if (selectedPhotoIndex >= draftPhotos.length) {
        selectedPhotoIndex = Math.max(0, draftPhotos.length - 1);
      }
      renderDraftPhotos();
    });

    thumb.append(selectBtn, remove);
    if (index === 0 && draftPhotos.length > 1) {
      thumb.append(element("span", "photo-cover-badge", "Cover"));
    }
    container.append(thumb);
  });
  $("#photo-cover-hint").hidden = draftPhotos.length < 2;
  $("#photos").parentElement.hidden = draftPhotos.length >= MAX_PHOTOS;
  syncSelectedPhotoCaptionUI();
}

function openEditor(memory = null, prefillYear = null) {
  editingId = memory?.id ?? null;
  letterDraft = memory ? memoryKind(memory) === "letter" : false;
  draftPhotos = memory ? [...memoryPhotos(memory)] : [];
  draftCaptions = memory?.captions ? { ...memory.captions } : {};
  selectedPhotoIndex = 0;
  detectedExifDate = null;
  $("#exif-suggestion").hidden = true;
  form.reset();

  $("#editor-heading").textContent = editingId ? "Edit memory" : "Add a memory";
  $("#memory-input-title").value = memory?.title ?? "";
  $("#memory-input-story").value = memory?.story ?? "";
  $("#memory-milestone").checked = Boolean(memory?.milestone);
  loadPlaceFields(memory);
  $("#memory-extras").open = Boolean(memory?.milestone || placeFor(memory ?? {}));

  const authorField = $("#memory-input-author");
  authorField.querySelector('option[value="Sajid & Flaka"]')?.remove();
  if (memory?.author === "Sajid & Flaka") authorField.append(new Option(memory.author, memory.author));
  authorField.value = memory?.author ?? state.author;
  $("#delete-memory").hidden = !editingId;
  $("#editor-error").textContent = "";

  // Smart date pre-fill: if browsing a past year (e.g., 2016), default straight to that year!
  let initialDate;
  if (memory?.date) {
    initialDate = memory.date;
  } else if (prefillYear && Number(prefillYear) !== CURRENT_YEAR) {
    initialDate = { mode: "season", year: Number(prefillYear), season: "Summer" };
  } else {
    initialDate = { mode: "day", value: nowDate() };
  }

  // Restore any unsaved new-memory text draft
  if (!editingId) {
    try {
      const savedDraft = JSON.parse(sessionStorage.getItem(DRAFT_STORAGE_KEY) || "null");
      if (savedDraft && (savedDraft.title || savedDraft.story)) {
        $("#memory-input-title").value = savedDraft.title || "";
        $("#memory-input-story").value = savedDraft.story || "";
        letterDraft = Boolean(savedDraft.letterDraft);
      }
    } catch {}
  }

  dateDrafts = new Map();
  activePrecision = initialDate.mode;
  form.elements.precision.value = initialDate.mode;
  renderDateFields(initialDate);
  renderEditorFormat();
  openDialog(editor);
}

/* ------------------------------------------------------------------
   Artistic Interactive Places Map (Preston-Focused Leaflet + Offline Fallback)
------------------------------------------------------------------ */

const PRESTON_CENTER = [53.7632, -2.7031];
const knownPlaces = {
  "Preston, UK": [53.7632, -2.7031],
  "Moor Park, Preston": [53.7740, -2.6980],
  "Moor Park High School, Preston": [53.7710, -2.6926],
  "Moor Park Avenue, Preston": [53.7722, -2.6962],
  "Deepdale Road, Preston": [53.7699, -2.6913],
  "Deepdale Stadium (PNE), Preston": [53.7722, -2.6881],
  "Deepdale Retail Park, Preston": [53.7739, -2.6782],
  "West View Leisure Centre, Preston": [53.7694, -2.6808],
  "Cardinal Newman College, Preston": [53.7566, -2.6879],
  "UCLan, Preston": [53.7630, -2.7074],
  "Preston College, Fulwood": [53.7848, -2.6996],
  "Black Bull, Fulwood": [53.7884, -2.7032],
  "Heavenly Desserts, Preston": [53.7586, -2.6994],
  "Trafford Centre, Manchester": [53.4657, -2.3503],
  "Avenham Park, Preston": [53.7533, -2.7042],
  "Miller Park, Preston": [53.7536, -2.7086],
  "Winckley Square, Preston": [53.7568, -2.7034],
  "Preston Docks, UK": [53.7614, -2.7392],
  "Fulwood, Preston": [53.7885, -2.7046],
  "Penwortham, Preston": [53.7469, -2.7254],
  "Brockholes, Preston": [53.7675, -2.6396],
  "Beacon Fell, Lancashire": [53.8685, -2.6425],
  "Ribble Valley, UK": [53.8547, -2.4112],
  "Lytham St Annes, UK": [53.7386, -2.9636],
  "Blackpool, UK": [53.8175, -3.0357],
  "Lancaster, UK": [54.0466, -2.8007],
  "Lake District, UK": [54.4609, -3.0886],
  "Manchester, UK": [53.4808, -2.2426],
  "Liverpool, UK": [53.4084, -2.9916],
  "London, UK": [51.5074, -0.1278],
  "York, UK": [53.9591, -1.0815],
  "Edinburgh, UK": [55.9533, -3.1883],
  "Dorset coast, UK": [50.62, -2.26],
  "Lake Como, Italy": [45.99, 9.26],
  "Paris, France": [48.8566, 2.3522],
  "Lisbon, Portugal": [38.7223, -9.1393],
  "Barcelona, Spain": [41.3874, 2.1686],
  "San Francisco, USA": [37.7749, -122.4194],
  "New York, USA": [40.7128, -74.006],
  "Tirana, Albania": [41.3275, 19.8187],
  "Amsterdam, Netherlands": [52.3676, 4.9041],
  "Istanbul, Türkiye": [41.0082, 28.9784]
};
const samplePlaces = {
  slow: "Lake Como, Italy",
  coast: "Dorset coast, UK",
  rain: "Edinburgh, UK",
  harbour: "Lisbon, Portugal"
};
const worldBounds = [0, 0, 720, 360];
let mapPreset = "preston";
let mapPlaces = [];
let selectedPlaceId = "";
let leafletMap = null;
let leafletTileLayer = null;
let leafletOverlayLayer = null;
let leafletSearchMarker = null;
let leafletTileTheme = "";
const leafletPinElements = new Map();

function normalizePlaceText(str) {
  return String(str || "")
    .toLowerCase()
    .replace(/['’.,()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function placeCoordinates(name) {
  const clean = normalizePlaceText(name);
  if (!clean) return null;
  const compact = clean.replace(/\s+/g, "");
  const entries = Object.entries(knownPlaces);
  for (const [label, coords] of entries) {
    const norm = normalizePlaceText(label);
    if (norm === clean || norm.replace(/\s+/g, "") === compact) return coords;
  }
  for (const [label, coords] of entries) {
    const norm = normalizePlaceText(label);
    const firstPart = normalizePlaceText(label.split(",")[0]);
    if (firstPart === clean || firstPart.replace(/\s+/g, "") === compact || norm.startsWith(clean + " ")) {
      return coords;
    }
  }
  if (clean.length >= 4) {
    for (const [label, coords] of entries) {
      const norm = normalizePlaceText(label);
      if (norm.includes(clean) || clean.includes(normalizePlaceText(label.split(",")[0]))) {
        return coords;
      }
    }
  }
  return null;
}

function syncPlacePinBadge() {
  const badge = $("#place-pin-status");
  if (!badge) return;
  const name = $("#memory-place")?.value.trim() || "";
  const lat = $("#memory-latitude")?.value || "";
  const lng = $("#memory-longitude")?.value || "";
  const hasPin = Boolean(name) && ((lat && lng) || Boolean(placeCoordinates(name)));
  badge.hidden = !hasPin;
}

function localPlaceMatches(query) {
  const q = normalizePlaceText(query);
  if (!q) return [];
  const compact = q.replace(/\s+/g, "");
  const results = [];
  const seen = new Set();

  const addIfMatch = (name, lat, lng, subtitle) => {
    const key = normalizePlaceText(name);
    if (seen.has(key)) return;
    const norm = key;
    if (norm.includes(q) || norm.replace(/\s+/g, "").includes(compact)) {
      seen.add(key);
      results.push({ name, subtitle, lat, lng, zoom: 14 });
    }
  };

  for (const [name, [lat, lng]] of Object.entries(knownPlaces)) {
    addIfMatch(name, lat, lng, "Saved spot");
  }
  for (const m of state.memories) {
    const p = placeFor(m);
    if (p && pinned(p)) addIfMatch(p.name, p.lat, p.lng, "From your memories");
  }
  return results.slice(0, 5);
}

function formatNominatimLabel(item) {
  const a = item.address || {};
  const primary = item.name || a.leisure || a.amenity || a.road || a.suburb || a.neighbourhood || a.village || a.town || a.city || item.display_name.split(",")[0];
  const area = a.city || a.town || a.village || a.county || a.state || a.country || "";
  const name = primary && area && normalizePlaceText(primary) !== normalizePlaceText(area)
    ? `${primary}, ${area}`
    : (primary || item.display_name.split(",").slice(0, 2).join(", "));
  const parts = String(item.display_name || "").split(",").map((s) => s.trim()).filter(Boolean);
  const subtitle = parts.slice(1, 4).join(", ");
  const type = String(item.type || item.addresstype || "");
  const zoom = ["city", "county", "state", "country"].includes(type) ? 11
    : ["town", "suburb", "village", "borough"].includes(type) ? 13
    : 15;
  return { name: name.slice(0, 100), subtitle, lat: Number(item.lat), lng: Number(item.lon), zoom };
}

async function fetchNominatimPlaces(query, limit = 5) {
  const run = async (extra = {}) => {
    const params = new URLSearchParams({
      format: "json",
      addressdetails: "1",
      limit: String(limit),
      q: query,
      viewbox: "-3.15,54.02,-2.28,53.58",
      ...extra
    });
    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
      headers: { Accept: "application/json" }
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  };
  let items = await run({ countrycodes: "gb" });
  if (!items.length) items = await run({});
  return items
    .map(formatNominatimLabel)
    .filter((p) => Number.isFinite(p.lat) && Number.isFinite(p.lng));
}

function renderPlaceSuggestions(container, items, onPick) {
  if (!container) return;
  container.replaceChildren();
  if (!items.length) {
    container.hidden = true;
    return;
  }
  for (const item of items) {
    const btn = element("button", "place-suggestion");
    btn.type = "button";
    const copy = element("span");
    copy.append(element("strong", "", item.name));
    if (item.subtitle) copy.append(element("small", "", item.subtitle));
    btn.append(withIcon(element("span"), "pin"), copy);
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      onPick(item);
    });
    container.append(btn);
  }
  container.hidden = false;
}

function placeFor(memory) {
  if (!memory) return null;
  if (memory.place) return memory.place;
  const name = memory.sample ? samplePlaces[memory.id] : null;
  if (!name) return null;
  const [lat, lng] = knownPlaces[name];
  return { name, lat, lng };
}

function pinned(place) {
  return Number.isFinite(place.lat) && Number.isFinite(place.lng);
}

function loadPlaceFields(memory) {
  const place = memory ? placeFor(memory) : null;
  $("#memory-place").value = place?.name ?? "";
  const suggested = place && placeCoordinates(place.name);
  const custom = place && pinned(place) && (!suggested || suggested[0] !== place.lat || suggested[1] !== place.lng);
  $("#memory-latitude").value = custom ? place.lat : "";
  $("#memory-longitude").value = custom ? place.lng : "";
  $("#coordinate-fields").open = Boolean(custom);
  const sug = $("#place-suggestions");
  if (sug) sug.hidden = true;
  syncPlacePinBadge();
}

function readPlaceFields() {
  const name = $("#memory-place").value.trim();
  const latitude = $("#memory-latitude").value;
  const longitude = $("#memory-longitude").value;
  if ((latitude || longitude) && (!name || !latitude || !longitude)) {
    throw new Error("Add a place name and both coordinates for a custom pin.");
  }
  if (!name) return null;
  const coordinates = latitude ? [Number(latitude), Number(longitude)] : placeCoordinates(name);
  return coordinates ? { name, lat: coordinates[0], lng: coordinates[1] } : { name };
}

async function lookupPlaceCoordinates() {
  const input = $("#memory-place");
  const btn = $("#lookup-place-btn");
  const query = input.value.trim();
  if (!query) {
    notify("Type a place or area first (e.g. Lytham, Moor Park)");
    input.focus();
    return;
  }
  const known = placeCoordinates(query);
  if (known) {
    $("#memory-latitude").value = known[0].toFixed(4);
    $("#memory-longitude").value = known[1].toFixed(4);
    syncPlacePinBadge();
    notify(`Pinned ${query}`);
    return;
  }
  btn.disabled = true;
  try {
    const items = await fetchNominatimPlaces(query, 3);
    if (!items.length) {
      notify("Couldn’t find that area — try adding a town name");
      return;
    }
    const best = items[0];
    $("#memory-place").value = best.name;
    $("#memory-latitude").value = best.lat.toFixed(5);
    $("#memory-longitude").value = best.lng.toFixed(5);
    syncPlacePinBadge();
    notify(`Pinned ${best.name}`);
  } catch {
    notify("Could not look up area right now");
  } finally {
    btn.disabled = false;
  }
}

function goToSearchedArea(area) {
  const sug = $("#map-search-suggestions");
  if (sug) sug.hidden = true;
  const input = $("#map-search-input");
  if (input) input.value = area.name;
  updateMapPresetButtons("");
  const map = ensureLeafletMap();
  if (map && typeof L !== "undefined") {
    if (leafletSearchMarker) {
      leafletSearchMarker.remove();
      leafletSearchMarker = null;
    }
    const iconPin = L.divIcon({
      className: "leaflet-search-pin-wrap",
      html: `<div class="leaflet-search-pin">${icon("pin")}</div>`,
      iconSize: [40, 40],
      iconAnchor: [20, 20]
    });
    leafletSearchMarker = L.marker([area.lat, area.lng], { icon: iconPin, title: area.name }).addTo(map);
    const zoom = area.zoom || 14;
    if (!motion.matches) map.flyTo([area.lat, area.lng], zoom, { duration: 0.9 });
    else map.setView([area.lat, area.lng], zoom, { animate: false });
  }
  const preview = $("#selected-place");
  const head = element("div", "selected-place-head");
  head.append(element("strong", "", area.name));
  const addHere = element("button", "subtle", "+ Add memory here");
  addHere.type = "button";
  addHere.addEventListener("click", () => {
    closeDialog(mapDialog, true);
    openEditor(null, activeYear);
    $("#memory-extras").open = true;
    $("#memory-place").value = area.name;
    $("#memory-latitude").value = area.lat.toFixed(5);
    $("#memory-longitude").value = area.lng.toFixed(5);
    syncPlacePinBadge();
  });
  head.append(addHere);

  // Also list any existing memories within ~1.2km of the searched area
  const nearby = mapPlaces.filter(({ place }) =>
    pinned(place) && Math.hypot(place.lat - area.lat, place.lng - area.lng) < 0.015
  );
  const nearbyBtns = nearby.slice(0, 6).map(({ memory }) => {
    const item = element("button", "text-button", memory.title);
    item.type = "button";
    item.dataset.placeMemory = memory.id;
    return item;
  });
  preview.replaceChildren(head, ...nearbyBtns);
  preview.hidden = false;
}

function mapPoint(place) {
  return [(place.lng + 180) * 2, (90 - place.lat) * 2];
}

function fittedBounds(points) {
  if (!points.length) return worldBounds;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const left = Math.min(...xs);
  const right = Math.max(...xs);
  const top = Math.min(...ys);
  const bottom = Math.max(...ys);
  const width = Math.min(720, Math.max(28, right - left + 24, (bottom - top + 24) * 2));
  const height = width / 2;
  return [
    Math.min(720 - width, Math.max(0, (left + right - width) / 2)),
    Math.min(360 - height, Math.max(0, (top + bottom - height) / 2)),
    width,
    height
  ];
}

function syncLeafletTheme() {
  if (!leafletMap || typeof L === "undefined") return;
  const theme = document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  if (!leafletTileLayer) {
    leafletTileLayer = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap"
    }).addTo(leafletMap);
  }
  if (leafletTileTheme !== theme) {
    leafletTileTheme = theme;
    if (mapDialog.open) renderMap(false);
  }
}

function ensureLeafletMap() {
  if (typeof L === "undefined") return null;
  const container = $("#leaflet-map");
  if (!container) return null;
  if (!leafletMap) {
    leafletMap = L.map(container, {
      center: PRESTON_CENTER,
      zoom: 13,
      minZoom: 2,
      maxZoom: 18,
      zoomControl: true,
      attributionControl: false,
      scrollWheelZoom: true
    });
    L.control.attribution({ prefix: false }).addTo(leafletMap);
    leafletOverlayLayer = L.layerGroup().addTo(leafletMap);
    $("#map-stage").classList.add("has-leaflet");
  }
  syncLeafletTheme();
  return leafletMap;
}

function updateMapPresetButtons(preset) {
  document.querySelectorAll("[data-map-preset]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.mapPreset === preset));
  });
}

function groupedPinnedPlaces() {
  const pinGroups = new Map();
  for (const item of mapPlaces.filter(({ place }) => pinned(place))) {
    const key = `${item.place.lat},${item.place.lng}`;
    if (!pinGroups.has(key)) pinGroups.set(key, []);
    pinGroups.get(key).push(item);
  }
  return [...pinGroups.values()];
}

function applyMapPreset(preset, animate = true) {
  mapPreset = preset;
  updateMapPresetButtons(preset);
  const groups = groupedPinnedPlaces();
  const duration = animate && !motion.matches ? 0.85 : 0;

  if (leafletMap && typeof L !== "undefined") {
    if (preset === "preston") {
      if (duration) leafletMap.flyTo(PRESTON_CENTER, 13, { duration });
      else leafletMap.setView(PRESTON_CENTER, 13, { animate: false });
    } else if (preset === "world") {
      if (duration) leafletMap.flyTo([36, 5], 2, { duration });
      else leafletMap.setView([36, 5], 2, { animate: false });
    } else if (groups.length) {
      const bounds = L.latLngBounds(groups.map(([{ place }]) => [place.lat, place.lng]));
      if (duration) leafletMap.flyToBounds(bounds, { padding: [40, 40], maxZoom: 13, duration });
      else leafletMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 13, animate: false });
    } else {
      if (duration) leafletMap.flyTo(PRESTON_CENTER, 12, { duration });
      else leafletMap.setView(PRESTON_CENTER, 12, { animate: false });
    }
    return;
  }
  renderSvgFallbackMap(groups);
}

function renderSvgFallbackMap(groups) {
  const points = groups.map(([{ place }]) => mapPoint(place));
  let bounds;
  if (mapPreset === "world") {
    bounds = worldBounds;
  } else if (mapPreset === "preston") {
    const [px, py] = mapPoint({ lat: PRESTON_CENTER[0], lng: PRESTON_CENTER[1] });
    bounds = [px - 22, py - 11, 44, 22];
  } else {
    bounds = fittedBounds(points);
  }
  const [left, top, width, height] = bounds;
  $("#places-map").setAttribute("viewBox", [left, top, width, height].join(" "));
  $("#map-route").setAttribute("d", points.slice().reverse().map(([x, y], i) => `${i ? "L " : "M "}${x} ${y}`).join(" "));
  const pins = $("#map-pins");
  pins.replaceChildren();
  groups.forEach((items, index) => {
    const [{ memory, place }] = items;
    const [x, y] = points[index];
    const button = withIcon(element("button", "map-pin"), "pin");
    button.type = "button";
    button.style.left = `${(x - left) * 100 / width}%`;
    button.style.top = `${(y - top) * 100 / height}%`;
    const label = items.length > 1 ? `${place.name}, ${countLabel(items.length)}` : place.name;
    button.title = label;
    button.setAttribute("aria-label", label);
    button.dataset.placePin = memory.id;
    button.setAttribute("aria-pressed", String(memory.id === selectedPlaceId));
    pins.append(button);
  });
}

function renderMap(applyView = true) {
  const groups = groupedPinnedPlaces();
  const map = ensureLeafletMap();
  if (!map) {
    renderSvgFallbackMap(groups);
    return;
  }

  leafletOverlayLayer.clearLayers();
  leafletPinElements.clear();

  const isDark = document.documentElement.dataset.theme === "dark";
  const routeColor = isDark ? "#f6b3c6" : "#8a3552";

  if (groups.length > 1) {
    const routeLatLngs = groups.slice().reverse().map(([{ place }]) => [place.lat, place.lng]);
    L.polyline(routeLatLngs, {
      color: routeColor,
      weight: 2.2,
      opacity: 0.72,
      dashArray: "5 8",
      lineCap: "round"
    }).addTo(leafletOverlayLayer);
  }

  const hasPinNearPreston = groups.some(([{ place }]) =>
    Math.abs(place.lat - PRESTON_CENTER[0]) < 0.01 && Math.abs(place.lng - PRESTON_CENTER[1]) < 0.01
  );
  if (!hasPinNearPreston) {
    const homeIcon = L.divIcon({
      className: "leaflet-home-beacon-wrap",
      html: '<div class="leaflet-home-beacon"><span class="leaflet-home-beacon-dot"></span><span>Preston</span></div>',
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
    L.marker(PRESTON_CENTER, { icon: homeIcon, interactive: false, keyboard: false }).addTo(leafletOverlayLayer);
  }

  for (const items of groups) {
    const [{ memory, place }] = items;
    const isSelected = memory.id === selectedPlaceId;
    const countBadge = items.length > 1 ? `<span class="leaflet-sf-count">${items.length}</span>` : "";
    const label = items.length > 1 ? `${place.name}, ${countLabel(items.length)}` : place.name;
    const pinIcon = L.divIcon({
      className: "leaflet-sf-pin-wrap",
      html: `<button type="button" class="leaflet-sf-pin${isSelected ? " is-selected" : ""}" aria-label="${label.replace(/"/g, "&quot;")}">${icon("pin")}${countBadge}</button>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19]
    });
    const marker = L.marker([place.lat, place.lng], { icon: pinIcon, title: label }).addTo(leafletOverlayLayer);
    marker.on("click", () => selectMapPlace(memory.id));
    leafletPinElements.set(memory.id, marker);
  }

  if (applyView) applyMapPreset(mapPreset, false);
}

function openMap() {
  mapPlaces = [...state.memories].sort((a, b) => sortValue(b) - sortValue(a))
    .map((memory) => ({ memory, place: placeFor(memory) })).filter(({ place }) => place);
  const hasRealPinned = mapPlaces.some(({ memory, place }) => !memory.sample && pinned(place));
  mapPreset = hasRealPinned ? "fit" : "preston";
  selectedPlaceId = "";
  if (leafletSearchMarker) {
    leafletSearchMarker.remove();
    leafletSearchMarker = null;
  }
  const mapSearchInput = $("#map-search-input");
  if (mapSearchInput) mapSearchInput.value = "";
  const mapSearchSug = $("#map-search-suggestions");
  if (mapSearchSug) mapSearchSug.hidden = true;
  $("#selected-place").hidden = true;
  if (typeof WORLD_LAND !== "undefined") $("#land-shape").setAttribute("d", WORLD_LAND);
  const count = new Set(mapPlaces.map(({ place }) => place.name.toLowerCase())).size;
  $("#map-summary").textContent = count
    ? `${count} ${count === 1 ? "place" : "places"} in our story`
    : "Centered on Preston · Add a place to any memory";
  const list = $("#place-list");
  list.replaceChildren();
  for (const { memory, place } of mapPlaces) {
    const button = element("button", "place-row");
    button.type = "button";
    button.dataset.placeMemory = memory.id;
    const images = memoryPhotos(memory);
    const thumbnail = images.length ? displayImage(images[0], "", "lazy", true) : withIcon(element("span"), "letter");
    const copy = element("span");
    const details = `${place.name}${pinned(place) ? "" : " · No pin"}${memory.sample ? " · Sample" : ""}`;
    copy.append(element("strong", "", memory.title), element("small", "", details));
    button.append(thumbnail, copy);
    list.append(button);
  }
  updateBottomTabs("map");
  openDialog(mapDialog);
  renderMap(true);
  if (leafletMap) {
    requestAnimationFrame(() => {
      leafletMap.invalidateSize();
      applyMapPreset(mapPreset, false);
    });
    setTimeout(() => {
      if (mapDialog.open && leafletMap) leafletMap.invalidateSize();
    }, 260);
  }
}

function selectMapPlace(id) {
  const selected = mapPlaces.find(({ memory }) => memory.id === id);
  if (!selected) return;
  selectedPlaceId = id;
  const preview = $("#selected-place");
  const related = mapPlaces.filter(({ place }) => place.lat === selected.place.lat && place.lng === selected.place.lng);
  const list = related.map(({ memory }) => {
    const item = element("button", "text-button", memory.title);
    item.type = "button";
    item.dataset.placeMemory = memory.id;
    return item;
  });
  preview.replaceChildren(element("strong", "", selected.place.name), ...list);
  preview.hidden = false;
  document.querySelectorAll("[data-place-pin]").forEach((pin) => {
    pin.setAttribute("aria-pressed", String(pin.dataset.placePin === id));
  });
  for (const [memId, marker] of leafletPinElements) {
    const btn = marker.getElement()?.querySelector(".leaflet-sf-pin");
    if (btn) btn.classList.toggle("is-selected", memId === id);
  }
  if (leafletMap && pinned(selected.place)) {
    const targetZoom = Math.max(leafletMap.getZoom(), 12);
    if (!motion.matches) leafletMap.flyTo([selected.place.lat, selected.place.lng], targetZoom, { duration: 0.7 });
    else leafletMap.setView([selected.place.lat, selected.place.lng], targetZoom, { animate: false });
  }
}

/* ------------------------------------------------------------------
   Settings, Cover Photo, .ics Calendar Export & JSON Vault Backup
------------------------------------------------------------------ */

function renderCoverPreview(ref) {
  const box = $("#cover-preview");
  box.replaceChildren();
  if (ref) {
    box.append(displayImage(ref, "", "eager", true));
  } else {
    box.append(withIcon(element("span"), "image"));
  }
  $("#remove-cover-photo").hidden = !ref;
}

function isVaultAdmin() {
  return !cloudMode || !cloudUser || cloudUser.id === "sajid";
}

function syncSettingsVisibility() {
  const admin = isVaultAdmin();
  const trigger = $("#settings-trigger");
  if (trigger) trigger.hidden = false;
  settings.querySelectorAll("[data-admin-only]").forEach((el) => {
    if (el.id === "clear-samples") {
      el.hidden = !admin || !state.memories.some((memory) => memory.sample);
    } else {
      el.hidden = !admin;
    }
  });
}

function openSettings() {
  pendingCoverPhoto = undefined;
  $("#settings-error").textContent = "";
  refreshCloudSettingsUI();
  refreshPushUI();
  if (isVaultAdmin()) renderCoverPreview(state.coverPhoto);
  openDialog(settings);
}

async function saveCoverPhotoNow(coverPhoto) {
  if (busy || !isVaultAdmin()) return;
  setBusy(true);
  $("#settings-error").textContent = "";
  try {
    if (cloudMode && cloudUser) {
      await cloudSaveSettings({ coverPhoto, lockEnabled: state.lockEnabled, personalised: true });
    }
    await persist((latest) => ({
      ...latest,
      anniversary: DEFAULT_ANNIVERSARY,
      coverPhoto,
      personalised: true
    }));
    renderCoverPreview(coverPhoto);
    refreshHome();
    notify(coverPhoto ? "Home background updated" : "Home background reset");
  } catch {
    $("#settings-error").textContent = "Couldn’t update the Home background right now.";
  } finally {
    setBusy(false);
  }
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportAnniversaryIcs() {
  const [, month, day] = (state.anniversary || DEFAULT_ANNIVERSARY).split("-").map(Number);
  const now = new Date();
  let nextYear = now.getFullYear();
  if (new Date(nextYear, month - 1, day) < new Date(now.getFullYear(), now.getMonth(), now.getDate())) {
    nextYear += 1;
  }
  const dt = `${nextYear}${String(month).padStart(2, "0")}${String(day).padStart(2, "0")}`;
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Our Days//Anniversary//EN",
    "BEGIN:VEVENT",
    `UID:our-days-anniversary-${dt}@local`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${dt}`,
    "RRULE:FREQ=YEARLY",
    "SUMMARY:Sajid & Flaka Anniversary — Our Days",
    "DESCRIPTION:Open Our Days to revisit your memories together.",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    "DESCRIPTION:Happy Anniversary! Open Our Days.",
    "TRIGGER:-PT0M",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");
  downloadFile("our-days-anniversary.ics", ics, "text/calendar;charset=utf-8");
  notify("Calendar reminder downloaded");
}

async function makeThumbBlob(blob, maxSide = 560, quality = 0.8) {
  const url = URL.createObjectURL(blob);
  const img = new Image();
  try {
    img.src = url;
    await img.decode();
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#faf7f0";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise((resolve, reject) => {
      canvas.toBlob((out) => (out ? resolve(out) : reject(new Error("Encode failed"))), "image/jpeg", quality);
    });
  } catch {
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function exportVaultBackup() {
  if (busy) return;
  setBusy(true);
  $("#settings-error").textContent = "";
  try {
    const photosOut = {};
    if (database) {
      const entries = await idbGetAllEntries("photos");
      for (const [id, record] of entries) {
        if (record?.blob) {
          const dataUrl = await blobToDataUrl(record.blob);
          photosOut[`idb:${id}`] = dataUrl;
          photosOut[`cloud:${id}`] = dataUrl;
        }
      }
    }

    // Also fetch any cloud photos uploaded from the other phone that aren't cached in this browser's IndexedDB
    if (cloudMode && cloudUser) {
      const cloudRefs = new Set();
      if (state.coverPhoto?.startsWith("cloud:")) cloudRefs.add(state.coverPhoto);
      for (const memory of state.memories) {
        for (const ref of memoryPhotos(memory)) {
          if (ref.startsWith("cloud:")) cloudRefs.add(ref);
        }
      }
      const missingRefs = [...cloudRefs].filter((ref) => !photosOut[ref]);
      if (missingRefs.length) notify(`Preparing backup (${missingRefs.length} cloud photos)…`);
      for (const ref of missingRefs) {
        const id = ref.slice(6);
        try {
          const res = await fetch(`/api/photos/${encodeURIComponent(id)}?size=full`, { credentials: "same-origin" });
          if (res.ok) {
            const blob = await res.blob();
            photosOut[ref] = await blobToDataUrl(blob);
          }
        } catch {
          // Keep exporting remaining photos even if one fails
        }
      }
    }

    const payload = {
      app: "Our Days",
      exportedAt: new Date().toISOString(),
      anniversary: state.anniversary,
      author: state.author,
      coverPhoto: state.coverPhoto,
      memories: state.memories,
      scheduleBlocks: (state.scheduleBlocks ?? []).filter((b) => !b.masked),
      scheduleTemplates: state.scheduleTemplates ?? [],
      hearts: state.hearts ?? { sajid: 0, flaka: 0 },
      embeddedPhotos: photosOut
    };
    downloadFile(`our-days-backup-${nowDate()}.json`, JSON.stringify(payload, null, 2), "application/json");
    notify("Vault backup downloaded");
  } catch {
    notify("Could not export backup");
  } finally {
    setBusy(false);
  }
}

async function importVaultBackup(file) {
  if (!file || busy || !isVaultAdmin()) return;
  setBusy(true);
  $("#settings-error").textContent = "";
  try {
    const data = JSON.parse(await file.text());
    if (!Array.isArray(data.memories)) throw new Error("Not a Memories SF backup file.");
    const embedded = data.embeddedPhotos || {};
    const refMap = new Map();

    const restoreRef = async (ref) => {
      if (!ref || typeof ref !== "string") return ref;
      if (refMap.has(ref)) return refMap.get(ref);
      const dataUrl = embedded[ref];
      if (!dataUrl || !dataUrl.startsWith("data:image/")) return ref;
      const blob = await dataUrlToBlob(dataUrl);
      const thumbBlob = await makeThumbBlob(blob);
      if (cloudMode && cloudUser) {
        const uploaded = await uploadPhotoBlobsToCloud(blob, thumbBlob);
        refMap.set(ref, uploaded.ref);
        return uploaded.ref;
      }
      const id = makeId("img");
      const hash = await hashBlob(blob);
      if (database) await idbPut("photos", id, { blob, thumbBlob, hash });
      photoUrlCache.set(id, URL.createObjectURL(blob));
      photoThumbCache.set(id, URL.createObjectURL(thumbBlob));
      const localRef = `idb:${id}`;
      refMap.set(ref, localRef);
      return localRef;
    };

    const restoredMemories = [];
    for (const memory of data.memories) {
      const nextPhotos = [];
      for (const ref of memory.photos ?? []) nextPhotos.push(await restoreRef(ref));
      const record = { ...memory, photos: nextPhotos, sample: false };
      if (cloudMode && cloudUser) {
        const saved = await cloudUpsertMemory(record);
        record.updatedAt = saved.memory?.updatedAt ?? new Date().toISOString();
      }
      restoredMemories.push(record);
    }

    const restoredBlocks = [];
    if (Array.isArray(data.scheduleBlocks)) {
      for (const block of data.scheduleBlocks) {
        if (!block?.id || block.masked) continue;
        const record = { ...block, masked: false };
        if (cloudMode && cloudUser) {
          const saved = await cloudUpsertScheduleBlock(record);
          Object.assign(record, saved.block);
        }
        restoredBlocks.push(record);
      }
    }

    const restoredTemplates = [];
    if (Array.isArray(data.scheduleTemplates)) {
      for (const tpl of data.scheduleTemplates) {
        if (!tpl?.id || !Array.isArray(tpl.blocks) || !tpl.blocks.length) continue;
        const record = { ...tpl };
        if (cloudMode && cloudUser) {
          const saved = await cloudUpsertScheduleTemplate(record);
          Object.assign(record, saved.template);
        }
        restoredTemplates.push(record);
      }
    }

    const coverPhoto = data.coverPhoto ? await restoreRef(data.coverPhoto) : state.coverPhoto;
    const anniversary = data.anniversary || state.anniversary;
    await persist((latest) => {
      const byId = new Map(latest.memories.map((m) => [m.id, m]));
      for (const m of restoredMemories) byId.set(m.id, m);

      const blockById = new Map((latest.scheduleBlocks ?? []).map((b) => [b.id, b]));
      for (const b of restoredBlocks) blockById.set(b.id, b);

      const tplById = new Map((latest.scheduleTemplates ?? []).map((t) => [t.id, t]));
      for (const t of restoredTemplates) tplById.set(t.id, t);

      const mergedHearts = data.hearts
        ? {
            sajid: Math.max(Number(latest.hearts?.sajid) || 0, Number(data.hearts.sajid) || 0),
            flaka: Math.max(Number(latest.hearts?.flaka) || 0, Number(data.hearts.flaka) || 0)
          }
        : (latest.hearts ?? { sajid: 0, flaka: 0 });

      return {
        ...latest,
        anniversary,
        coverPhoto,
        memories: [...byId.values()],
        scheduleBlocks: [...blockById.values()],
        scheduleTemplates: [...tplById.values()],
        hearts: mergedHearts
      };
    });
    if (cloudMode && cloudUser) {
      await cloudSaveSettings({ anniversary, coverPhoto, lockEnabled: state.lockEnabled, personalised: true });
    }
    closeDialog(settings);
    refreshHome();
    if (!hasUserNavigatedYear) activeYear = defaultTimelineYear();
    renderTimeline(activeYear);
    renderWeek();
    renderHeartScore();
    refreshActivityBadge();
    notify(`Restored ${countLabel(restoredMemories.length)}`);
  } catch (err) {
    $("#settings-error").textContent = err?.message || "Could not restore backup file.";
  } finally {
    setBusy(false);
  }
}

/* ------------------------------------------------------------------
   Cloud Sync & Passkey (Face ID / WebAuthn) Client
------------------------------------------------------------------ */

function bytesToBase64UrlClient(buf) {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytesClient(str) {
  const padded = String(str).replace(/-/g, "+").replace(/_/g, "/") + "==".slice((2 - String(str).length * 3) & 3);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function apiFetch(path, options = {}) {
  const res = await fetch(path, { credentials: "same-origin", ...options });
  const isJson = (res.headers.get("Content-Type") || "").includes("application/json");
  const payload = isJson ? await res.json().catch(() => ({})) : {};
  if (!res.ok) {
    const err = new Error(payload.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return payload;
}

async function uploadPhotoBlobsToCloud(fullBlob, thumbBlob) {
  const fd = new FormData();
  fd.append("full", fullBlob, "photo.jpg");
  fd.append("thumb", thumbBlob, "thumb.jpg");
  return apiFetch("/api/photos", { method: "POST", body: fd });
}

async function cloudUpsertMemory(record) {
  return apiFetch(`/api/memories/${encodeURIComponent(record.id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record)
  });
}

async function cloudSavePartnerNote(memoryId, partnerNote) {
  return apiFetch(`/api/memories/${encodeURIComponent(memoryId)}/partner-note`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(partnerNote ?? { text: null })
  });
}

async function cloudDeleteMemory(memoryId) {
  return apiFetch(`/api/memories/${encodeURIComponent(memoryId)}`, { method: "DELETE" });
}

async function cloudSaveSettings(payload) {
  return apiFetch("/api/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
}

async function cloudUpsertScheduleBlock(block) {
  return apiFetch(`/api/schedule/blocks/${encodeURIComponent(block.id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(block)
  });
}

async function cloudDeleteScheduleBlock(blockId) {
  return apiFetch(`/api/schedule/blocks/${encodeURIComponent(blockId)}`, { method: "DELETE" });
}

async function cloudBulkDeleteScheduleBlocks(ids) {
  return apiFetch("/api/schedule/blocks/bulk-delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids })
  });
}

async function cloudUpsertScheduleTemplate(tpl) {
  return apiFetch(`/api/schedule/templates/${encodeURIComponent(tpl.id)}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(tpl)
  });
}

async function cloudDeleteScheduleTemplate(tplId) {
  return apiFetch(`/api/schedule/templates/${encodeURIComponent(tplId)}`, { method: "DELETE" });
}

async function cloudApplyScheduleTemplate(tplId, weekStarts) {
  return apiFetch(`/api/schedule/templates/${encodeURIComponent(tplId)}/apply`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ weekStart: weekStarts[0], weekStarts })
  });
}

function refreshCloudSettingsUI() {
  syncSettingsVisibility();
  const box = $("#cloud-account-box");
  const logoutBtn = $("#cloud-logout-btn");
  const lockBtn = $("#lock-vault-btn");
  const trashBtn = $("#open-trash-btn");
  const note = $("#storage-mode-note");
  if (!cloudMode || !cloudUser) {
    box.hidden = true;
    logoutBtn.hidden = true;
    lockBtn.hidden = false;
    if (trashBtn) trashBtn.hidden = true;
    if (note) note.textContent = "Local vault · stored privately in this browser";
    return;
  }
  box.hidden = false;
  logoutBtn.hidden = false;
  lockBtn.hidden = true;
  if (trashBtn) trashBtn.hidden = false;
  if (note) note.textContent = `Private cloud vault · ${cloudUser.displayName}`;
  $("#cloud-user-label").textContent = `Signed in as ${cloudUser.displayName}`;
  $("#cloud-sync-status").textContent = lastSyncedAt
    ? `Synced · ${cloudPasskeyCount ? `${cloudPasskeyCount} Face ID Passkey` : "90-day session"}`
    : "Synced across both phones";

  const localOnly = state.memories.filter((m) => !m.sample && !m.updatedAt);
  const uploadBtn = $("#upload-local-btn");
  uploadBtn.hidden = localOnly.length === 0;
  if (localOnly.length) {
    uploadBtn.textContent = `Upload ${countLabel(localOnly.length)} from this browser`;
  }
}

/* ------------------------------------------------------------------
   Service Worker (Offline PWA), iPhone Web Push & Recently Deleted
------------------------------------------------------------------ */

function isStandaloneDisplay() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function clearSwPhotoCache() {
  try {
    navigator.serviceWorker?.controller?.postMessage({ type: "CLEAR_PHOTO_CACHE" });
    swRegistration?.active?.postMessage({ type: "CLEAR_PHOTO_CACHE" });
  } catch {}
}

async function handlePushTarget(memoryId) {
  if (!memoryId) return;
  if ($("#app-shell").hidden) {
    pendingPushMemoryId = memoryId;
    return;
  }
  if (cloudMode && cloudUser) await syncWithCloud(false);
  const target = state.memories.find((m) => m.id === memoryId);
  if (target) {
    hasUserNavigatedYear = true;
    if (location.hash !== "#memories") location.hash = "#memories";
    scrollToYear(dateParts(target.date)[0], false);
    openMemory(target.id);
  }
}

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  navigator.serviceWorker.register("./sw.js").then((reg) => {
    swRegistration = reg;
    if (settings?.open && cloudMode && cloudUser) refreshPushUI();
  }).catch(() => {});

  navigator.serviceWorker.addEventListener("message", (event) => {
    if (event.data?.type === "OPEN_PUSH_TARGET") {
      handlePushTarget(event.data.memoryId || null);
    }
  });
}

async function refreshPushUI() {
  const toggleBtn = $("#push-toggle-btn");
  const toggleLabel = $("#push-toggle-label");
  const testBtn = $("#push-test-btn");
  const helpNote = $("#push-help-note");
  if (!toggleBtn || !toggleLabel || !testBtn || !helpNote) return;

  if (!cloudMode || !cloudUser) {
    toggleBtn.hidden = true;
    testBtn.hidden = true;
    helpNote.hidden = true;
    return;
  }

  if (isIOSDevice && !isStandaloneDisplay()) {
    toggleBtn.hidden = true;
    testBtn.hidden = true;
    helpNote.textContent = "Add Our Days to your iPhone Home Screen (Share → Add to Home Screen) to turn on iPhone notifications.";
    helpNote.hidden = false;
    return;
  }

  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
    toggleBtn.hidden = true;
    testBtn.hidden = true;
    helpNote.textContent = "Push notifications aren’t supported in this browser.";
    helpNote.hidden = false;
    return;
  }

  try {
    if (!pushConfigured) {
      const cfg = await apiFetch("/api/push/config");
      pushConfigured = Boolean(cfg.configured && cfg.publicKey);
      pushPublicKey = cfg.publicKey || "";
    }
  } catch {
    toggleBtn.hidden = true;
    testBtn.hidden = true;
    helpNote.hidden = true;
    return;
  }

  if (!pushConfigured || !pushPublicKey) {
    toggleBtn.hidden = true;
    testBtn.hidden = true;
    helpNote.hidden = true;
    return;
  }

  if (Notification.permission === "denied") {
    toggleBtn.hidden = true;
    testBtn.hidden = true;
    helpNote.textContent = "Notifications are blocked for Our Days. Enable them in iPhone Settings → Notifications → Our Days.";
    helpNote.hidden = false;
    return;
  }

  helpNote.hidden = true;
  try {
    const reg = swRegistration || await navigator.serviceWorker.ready;
    swRegistration = reg;
    const sub = await reg.pushManager.getSubscription();
    pushSubscribed = Boolean(sub);
    toggleBtn.hidden = false;
    toggleBtn.classList.toggle("is-enabled", pushSubscribed);
    toggleLabel.textContent = pushSubscribed ? "iPhone notifications on" : "Enable iPhone notifications";
    testBtn.hidden = !pushSubscribed;
  } catch {
    toggleBtn.hidden = true;
    testBtn.hidden = true;
  }
}

async function togglePushNotifications() {
  if (busy || !cloudMode || !cloudUser || !pushPublicKey) return;
  $("#settings-error").textContent = "";
  setBusy(true);
  try {
    const reg = swRegistration || await navigator.serviceWorker.ready;
    swRegistration = reg;
    const existing = await reg.pushManager.getSubscription();
    if (existing) {
      const endpoint = existing.endpoint;
      await existing.unsubscribe().catch(() => {});
      await apiFetch("/api/push/unsubscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ endpoint })
      }).catch(() => {});
      pushSubscribed = false;
      notify("iPhone notifications turned off");
    } else {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        await refreshPushUI();
        notify("Notification permission was not granted");
        return;
      }
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: base64UrlToBytesClient(pushPublicKey)
      });
      const json = sub.toJSON();
      await apiFetch("/api/push/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: json.endpoint,
          keys: json.keys,
          deviceLabel: navigator.platform || "iPhone"
        })
      });
      pushSubscribed = true;
      notify("iPhone notifications enabled!");
    }
    await refreshPushUI();
  } catch (err) {
    $("#settings-error").textContent = err?.message || "Could not update iPhone notifications.";
  } finally {
    setBusy(false);
  }
}

async function sendTestPush() {
  if (busy || !cloudMode || !cloudUser) return;
  setBusy(true);
  $("#settings-error").textContent = "";
  try {
    const res = await apiFetch("/api/push/test", { method: "POST" });
    notify(res.sent > 0 ? "Test notification sent" : "No active device subscription found");
  } catch (err) {
    $("#settings-error").textContent = err?.message || "Could not send test notification.";
  } finally {
    setBusy(false);
  }
}

async function renderTrashList() {
  const list = $("#trash-list");
  if (!list) return;
  list.replaceChildren(element("p", "settings-note", "Loading recently deleted memories…"));
  try {
    const res = await apiFetch("/api/memories/trash");
    const items = res.memories ?? [];
    list.replaceChildren();
    if (!items.length) {
      list.append(element("p", "settings-note", "Nothing in Recently Deleted."));
      return;
    }
    for (const item of items) {
      const row = element("div", "trash-row");
      const info = element("div", "trash-row-info");
      const daysText = item.daysLeft === 1 ? "1 day left" : `${item.daysLeft} days left`;
      info.append(
        element("strong", "", item.title),
        element("small", "", [dateLabel(item.date), item.author, daysText].filter(Boolean).join(" · "))
      );
      const btn = element("button", "subtle trash-restore-btn", "Restore");
      btn.type = "button";
      btn.dataset.restoreMemory = item.id;
      row.append(info, btn);
      list.append(row);
    }
  } catch (err) {
    list.replaceChildren(element("p", "inline-error", err?.message || "Could not load Recently Deleted."));
  }
}

function openTrash() {
  if (!cloudMode || !cloudUser) return;
  openDialog(trashDialog);
  renderTrashList();
}

async function restoreDeletedMemory(memoryId) {
  if (busy || !cloudMode || !cloudUser || !memoryId) return;
  setBusy(true);
  try {
    const res = await apiFetch(`/api/memories/${encodeURIComponent(memoryId)}/restore`, { method: "POST" });
    if (res.memory) {
      await persist((latest) => ({
        ...latest,
        memories: [...latest.memories.filter((m) => m.id !== res.memory.id), res.memory]
      }));
      refreshHome();
      renderTimeline(activeYear);
      refreshActivityBadge();
    }
    await renderTrashList();
    notify("Memory restored");
  } catch (err) {
    notify(err?.message || "Could not restore memory");
  } finally {
    setBusy(false);
  }
}

function isNetworkError(err) {
  return navigator.onLine === false || !err || typeof err.status !== "number" || err.status >= 500;
}

function updateOnlineIndicator(syncing = false) {
  const pill = $("#offline-pill");
  if (!pill) return;
  const queued = (state.offlineQueue ?? []).length;
  if (navigator.onLine === false) {
    pill.textContent = queued ? `Offline · ${queued} queued` : "Offline";
    pill.hidden = false;
  } else if (syncing) {
    pill.textContent = "Syncing…";
    pill.hidden = false;
  } else if (queued && cloudMode && cloudUser) {
    pill.textContent = `${queued} pending`;
    pill.hidden = false;
  } else {
    pill.hidden = true;
  }
}

async function enqueueOfflineOp(op) {
  await persist((latest) => {
    const prev = Array.isArray(latest.offlineQueue) ? latest.offlineQueue : [];
    const filtered = prev.filter((item) => !(item.id === op.id && item.type === op.type));
    return { ...latest, offlineQueue: [...filtered, op] };
  });
  updateOnlineIndicator(false);
}

let flushingOfflineQueue = false;
async function flushOfflineQueue(showToast = false) {
  if (flushingOfflineQueue || !cloudMode || !cloudUser || navigator.onLine === false) return 0;
  const queue = Array.isArray(state.offlineQueue) ? [...state.offlineQueue] : [];
  if (!queue.length) return 0;
  flushingOfflineQueue = true;
  updateOnlineIndicator(true);
  let syncedCount = 0;
  try {
    const remaining = [];
    let failed = false;
    for (const op of queue) {
      if (failed) {
        remaining.push(op);
        continue;
      }
      try {
        if (op.type === "upsert_memory") {
          const current = state.memories.find((m) => m.id === op.id) || op.record;
          if (!current) continue;
          const nextPhotos = [];
          const nextCaptions = { ...(current.captions || {}) };
          for (const ref of current.photos ?? []) {
            if (ref.startsWith("idb:") && database) {
              const rec = await idbGet("photos", ref.slice(4));
              if (rec?.blob) {
                const uploaded = await uploadPhotoBlobsToCloud(rec.blob, rec.thumbBlob || rec.blob);
                nextPhotos.push(uploaded.ref);
                if (nextCaptions[ref]) {
                  nextCaptions[uploaded.ref] = nextCaptions[ref];
                  delete nextCaptions[ref];
                }
                continue;
              }
            }
            nextPhotos.push(ref);
          }
          const payload = { ...current, photos: nextPhotos, captions: nextCaptions };
          const saved = await cloudUpsertMemory(payload);
          payload.createdAt = saved.memory?.createdAt ?? payload.createdAt;
          payload.updatedAt = saved.memory?.updatedAt ?? payload.updatedAt;
          await persist((latest) => ({
            ...latest,
            memories: latest.memories.map((m) => (m.id === payload.id ? payload : m))
          }));
          syncedCount += 1;
        } else if (op.type === "partner_note") {
          await cloudSavePartnerNote(op.id, op.partnerNote);
          syncedCount += 1;
        } else if (op.type === "delete_memory") {
          try {
            await cloudDeleteMemory(op.id);
          } catch (err) {
            if (err?.status !== 404) throw err;
          }
          syncedCount += 1;
        }
      } catch (err) {
        if (isNetworkError(err)) {
          failed = true;
          remaining.push(op);
        }
      }
    }
    await persist((latest) => ({ ...latest, offlineQueue: remaining }));
    if (showToast && syncedCount > 0) {
      notify(syncedCount === 1 ? "Synced 1 offline change" : `Synced ${syncedCount} offline changes`);
    }
  } finally {
    flushingOfflineQueue = false;
    updateOnlineIndicator(false);
  }
  return syncedCount;
}

function startBackgroundSync() {
  clearInterval(backgroundSyncTimer);
  backgroundSyncTimer = 0;
  if (!cloudMode || !cloudUser) return;
  backgroundSyncTimer = setInterval(() => {
    if (document.hidden || busy || photoTask || editor.open || $("#app-shell").hidden) return;
    if (cloudMode && cloudUser && navigator.onLine !== false) syncWithCloud(false);
  }, 20000);
}

function stopBackgroundSync() {
  clearInterval(backgroundSyncTimer);
  backgroundSyncTimer = 0;
}

async function syncWithCloud(full = false) {
  if (!cloudMode || !cloudUser || syncInFlight || navigator.onLine === false) return;
  if ((state.offlineQueue ?? []).length) {
    await flushOfflineQueue(true);
  }
  syncInFlight = true;
  try {
    const prevSajid = Number(state.hearts?.sajid) || 0;
    const prevFlaka = Number(state.hearts?.flaka) || 0;
    const prevCover = state.coverPhoto;

    const query = !full && lastSyncedAt ? `?since=${encodeURIComponent(lastSyncedAt)}` : "";
    const data = await apiFetch(`/api/sync${query}`);
    lastSyncedAt = data.serverTime;

    const memoriesChanged = full
      || (data.memories?.length ?? 0) > 0
      || (data.deletedIds?.length ?? 0) > 0
      || (data.settings && (data.settings.coverPhoto ?? null) !== prevCover);
    const scheduleChanged = full
      || (data.scheduleBlocks?.length ?? 0) > 0
      || (data.deletedScheduleBlockIds?.length ?? 0) > 0
      || (data.scheduleTemplates?.length ?? 0) > 0
      || (data.deletedScheduleTemplateIds?.length ?? 0) > 0;

    await persist((latest) => {
      const localUnsynced = latest.memories.filter((m) => !m.sample && !m.updatedAt);
      const map = new Map();
      if (data.incremental) {
        for (const m of latest.memories) map.set(m.id, m);
      } else {
        for (const m of localUnsynced) map.set(m.id, m);
      }
      for (const m of data.memories ?? []) map.set(m.id, m);
      for (const delId of data.deletedIds ?? []) map.delete(delId);

      // Keep sample memories only if cloud vault is completely empty and user hasn't cleared them
      const mergedMemories = map.size ? [...map.values()] : latest.memories;

      const blockMap = new Map();
      const latestBlocks = latest.scheduleBlocks ?? [];
      if (data.incremental) {
        for (const b of latestBlocks) blockMap.set(b.id, b);
      } else {
        for (const b of latestBlocks) if (!b.updatedAt) blockMap.set(b.id, b);
      }
      for (const b of data.scheduleBlocks ?? []) blockMap.set(b.id, b);
      for (const delId of data.deletedScheduleBlockIds ?? []) blockMap.delete(delId);

      const tplMap = new Map();
      const latestTpls = latest.scheduleTemplates ?? [];
      if (data.incremental) {
        for (const t of latestTpls) tplMap.set(t.id, t);
      } else {
        for (const t of latestTpls) if (!t.updatedAt) tplMap.set(t.id, t);
      }
      for (const t of data.scheduleTemplates ?? []) tplMap.set(t.id, t);
      for (const delId of data.deletedScheduleTemplateIds ?? []) tplMap.delete(delId);

      return {
        ...latest,
        anniversary: DEFAULT_ANNIVERSARY,
        coverPhoto: data.settings ? (data.settings.coverPhoto ?? null) : latest.coverPhoto,
        lockEnabled: data.settings ? data.settings.lockEnabled : latest.lockEnabled,
        personalised: data.settings ? data.settings.personalised : latest.personalised,
        author: cloudUser.displayName,
        memories: mergedMemories,
        scheduleBlocks: [...blockMap.values()],
        scheduleTemplates: [...tplMap.values()],
        heartsDay: data.heartsDay || nowDate(),
        heartStats: data.heartStats ?? latest.heartStats,
        hearts: data.hearts
          ? (latest.heartsDay === (data.heartsDay || nowDate())
              ? {
                  sajid: Math.max(Number(latest.hearts?.sajid) || 0, Number(data.hearts.sajid) || 0),
                  flaka: Math.max(Number(latest.hearts?.flaka) || 0, Number(data.hearts.flaka) || 0)
                }
              : {
                  sajid: Number(data.hearts.sajid) || 0,
                  flaka: Number(data.hearts.flaka) || 0
                })
          : (latest.heartsDay === nowDate() ? (latest.hearts ?? { sajid: 0, flaka: 0 }) : { sajid: 0, flaka: 0 })
      };
    });

    if (memoriesChanged) {
      refreshHome();
      if (!hasUserNavigatedYear) activeYear = defaultTimelineYear();
      renderTimeline(activeYear);
    }
    if (scheduleChanged) {
      renderWeek();
    }

    const partnerKey = currentUserKey() === "sajid" ? "flaka" : "sajid";
    const partnerBumped = partnerKey === "sajid"
      ? (Number(state.hearts?.sajid) || 0) > prevSajid
      : (Number(state.hearts?.flaka) || 0) > prevFlaka;
    renderHeartScore(partnerBumped ? partnerKey : null);
    refreshActivityBadge();
    if (heartsDialog?.open) renderHeartHistory();
    if (activityDialog?.open) renderActivityList();

    if (selectedMemory && reader.open) {
      const updated = state.memories.find((m) => m.id === selectedMemory.id);
      if (updated) {
        selectedMemory = updated;
        renderPartnerNote(updated);
      }
    }
    refreshCloudSettingsUI();
  } catch (err) {
    if (err.status === 401) {
      cloudUser = null;
      stopBackgroundSync();
      showAuthGate();
    }
  } finally {
    syncInFlight = false;
  }
}

async function uploadLocalMemoriesToCloud() {
  if (!cloudMode || !cloudUser || busy) return;
  const localOnly = state.memories.filter((m) => !m.sample && !m.updatedAt);
  if (!localOnly.length) return;
  setBusy(true);
  try {
    for (const memory of localOnly) {
      const nextPhotos = [];
      for (const ref of memory.photos ?? []) {
        if (ref.startsWith("idb:") && database) {
          const rec = await idbGet("photos", ref.slice(4));
          if (rec?.blob) {
            const uploaded = await uploadPhotoBlobsToCloud(rec.blob, rec.thumbBlob || rec.blob);
            nextPhotos.push(uploaded.ref);
            continue;
          }
        }
        nextPhotos.push(ref);
      }
      await cloudUpsertMemory({ ...memory, photos: nextPhotos });
    }
    await syncWithCloud(true);
    notify(`Uploaded ${countLabel(localOnly.length)} to shared vault`);
  } catch {
    $("#settings-error").textContent = "Some local memories couldn’t be uploaded. Try again.";
  } finally {
    setBusy(false);
  }
}

async function registerPasskey(inviteToken = null) {
  if (!window.PublicKeyCredential || !navigator.credentials?.create) {
    throw new Error("Passkeys aren’t supported in this browser. Use ‘Sign in on this device’ instead.");
  }
  const { challengeId, options } = await apiFetch("/api/auth/passkey/register/options", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(inviteToken ? { inviteToken } : {})
  });

  const publicKey = {
    ...options,
    challenge: base64UrlToBytesClient(options.challenge),
    user: { ...options.user, id: base64UrlToBytesClient(options.user.id) },
    excludeCredentials: (options.excludeCredentials || []).map((c) => ({
      ...c,
      id: base64UrlToBytesClient(c.id)
    }))
  };

  const credential = await navigator.credentials.create({ publicKey });
  if (!credential) throw new Error("Passkey setup was cancelled.");

  const resPayload = {
    id: credential.id,
    type: credential.type,
    response: {
      clientDataJSON: bytesToBase64UrlClient(credential.response.clientDataJSON),
      attestationObject: bytesToBase64UrlClient(credential.response.attestationObject),
      publicKey: credential.response.getPublicKey ? bytesToBase64UrlClient(credential.response.getPublicKey()) : null
    }
  };

  return apiFetch("/api/auth/passkey/register/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ challengeId, credential: resPayload, deviceLabel: navigator.platform || "iPhone" })
  });
}

async function loginWithPasskey() {
  if (!window.PublicKeyCredential || !navigator.credentials?.get) {
    throw new Error("Passkeys aren’t supported in this browser.");
  }
  const { challengeId, options } = await apiFetch("/api/auth/passkey/login/options", { method: "POST" });
  const publicKey = {
    ...options,
    challenge: base64UrlToBytesClient(options.challenge)
  };
  const credential = await navigator.credentials.get({ publicKey });
  if (!credential) throw new Error("Sign-in cancelled.");

  const resPayload = {
    id: credential.id,
    type: credential.type,
    response: {
      clientDataJSON: bytesToBase64UrlClient(credential.response.clientDataJSON),
      authenticatorData: bytesToBase64UrlClient(credential.response.authenticatorData),
      signature: bytesToBase64UrlClient(credential.response.signature)
    }
  };

  return apiFetch("/api/auth/passkey/login/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ challengeId, credential: resPayload })
  });
}

function setSelectedWho(who) {
  selectedWho = who === "flaka" ? "flaka" : "sajid";
  try { localStorage.setItem("memories-sf-who", selectedWho); } catch {}
  slideChoice($("#entrance-who"), [...document.querySelectorAll("[data-who]")], selectedWho, "who");
}

function showAuthGate() {
  $("#app-shell").hidden = $("#app-shell").inert = true;
  $("#entrance-who").hidden = !cloudMode;
  $("#entrance-passkey-btn").hidden = !(cloudMode && cloudHasPasskeys);
  setSelectedWho(selectedWho);
  setUnlockMode("passcode");
  refreshEntranceBackdrop();
  entranceForm.reset();
  $("#entrance-error").textContent = "";
  $("#entrance").hidden = false;
  entranceCode.focus({ preventScroll: true });
  syncClock();
}

async function finishCloudSignIn(user) {
  cloudUser = user;
  if (location.search.includes("invite=")) {
    history.replaceState({}, "", location.pathname + location.hash);
  }
  const me = await apiFetch("/api/auth/me").catch(() => null);
  if (me?.authenticated) cloudPasskeyCount = me.passkeyCount ?? 0;
  await syncWithCloud(true);
  revealVault(true);
}

/* ------------------------------------------------------------------
   Weekly Routine, Clash View, Free Windows & Reusable Templates (D1)
------------------------------------------------------------------ */

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const DAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LANE_START_MIN = 0;    // 00:00 (full 24h so overnight shifts never clip)
const LANE_END_MIN = 1440;   // 24:00
const FREE_START_MIN = 480;  // 08:00
const FREE_END_MIN = 1320;   // 22:00
const MIN_FREE_WINDOW = 90;  // 1h 30m

function isoFromUtcDate(d) {
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

function mondayOfDate(date = new Date()) {
  const day = (date.getDay() + 6) % 7; // Mon = 0 .. Sun = 6
  const utc = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() - day));
  return isoFromUtcDate(utc);
}

function shiftIsoDate(iso, deltaDays) {
  const [y, m, d] = iso.split("-").map(Number);
  return isoFromUtcDate(new Date(Date.UTC(y, m - 1, d + deltaDays)));
}

function formatMin(minutes) {
  const total = Math.max(0, Number(minutes) || 0);
  const mod = total === 1440 ? 1440 : total % 1440;
  const h = Math.floor(mod / 60);
  const m = mod % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function parseTimeToMin(str) {
  const [h, m] = String(str || "09:00").split(":").map(Number);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 540;
  return Math.max(0, Math.min(1439, h * 60 + m));
}

function formatWeekRange(weekStart) {
  const endIso = shiftIsoDate(weekStart, 6);
  const [, sm, sd] = weekStart.split("-").map(Number);
  const [, em, ed] = endIso.split("-").map(Number);
  if (sm === em) return `${sd} – ${ed} ${SHORT_MONTHS[sm - 1]}`;
  return `${sd} ${SHORT_MONTHS[sm - 1]} – ${ed} ${SHORT_MONTHS[em - 1]}`;
}

function currentUserKey() {
  if (cloudUser?.id === "flaka" || state.author === "Flaka") return "flaka";
  return "sajid";
}

let activeWeekStart = mondayOfDate(new Date());
let weekFilter = "all";
let weekSelectMode = false;
let selectedWeekBlockIds = new Set();
let editingBlockId = null;
let editingBlockWeekStart = null;
let scheduleBlockOwner = "sajid";
let selectedScheduleDays = new Set([0]);
let selectedTplDays = new Set([0, 1, 2, 3, 4]);

function editableWeekBlocks(weekStart = activeWeekStart) {
  return weekBlocksFor(weekStart).filter((b) => {
    if (b.masked) return false;
    if (weekFilter === "sajid") return b.owner === "sajid" || b.owner === "both";
    if (weekFilter === "flaka") return b.owner === "flaka" || b.owner === "both";
    return true;
  });
}

function exitWeekSelectMode() {
  weekSelectMode = false;
  selectedWeekBlockIds.clear();
  syncWeekSelectUI();
}

function syncWeekSelectUI() {
  const editable = editableWeekBlocks();
  const editableIds = new Set(editable.map((b) => b.id));
  for (const id of [...selectedWeekBlockIds]) {
    if (!editableIds.has(id)) selectedWeekBlockIds.delete(id);
  }
  if (weekSelectMode && !editable.length) {
    weekSelectMode = false;
    selectedWeekBlockIds.clear();
  }
  const selectBtn = $("#week-select-btn");
  if (selectBtn) {
    selectBtn.hidden = editable.length === 0 || weekFilter === "free";
    selectBtn.setAttribute("aria-pressed", String(weekSelectMode));
  }
  const bar = $("#week-select-bar");
  if (bar) bar.hidden = !weekSelectMode;
  const count = selectedWeekBlockIds.size;
  const countEl = $("#week-select-count");
  if (countEl) countEl.textContent = count === 1 ? "1 selected" : `${count} selected`;
  const delBtn = $("#week-delete-selected");
  if (delBtn) {
    delBtn.disabled = count === 0 || busy;
    delBtn.textContent = count > 0 ? `Delete (${count})` : "Delete";
  }
  const allBtn = $("#week-select-all");
  if (allBtn) {
    allBtn.textContent = count > 0 && count === editable.length ? "Clear all" : "Select all";
  }
}

async function deleteSelectedWeekBlocks() {
  const ids = [...selectedWeekBlockIds];
  if (!ids.length || busy) return;
  const label = ids.length === 1 ? "1 selected event" : `${ids.length} selected events`;
  if (!window.confirm(`Delete ${label}?`)) return;
  setBusy(true);
  syncWeekSelectUI();
  try {
    let deletedIds = ids;
    if (cloudMode && cloudUser) {
      const res = await cloudBulkDeleteScheduleBlocks(ids);
      deletedIds = res.deletedIds ?? ids;
    }
    const delSet = new Set(deletedIds);
    await persist((latest) => ({
      ...latest,
      scheduleBlocks: (latest.scheduleBlocks ?? []).filter((b) => !delSet.has(b.id))
    }));
    exitWeekSelectMode();
    renderWeek();
    notify(deletedIds.length === 1 ? "Deleted 1 event" : `Deleted ${deletedIds.length} events`);
  } catch (err) {
    notify(err?.message || "Couldn’t delete selected events");
  } finally {
    setBusy(false);
    syncWeekSelectUI();
  }
}

function formatDuration(startMin, endMin) {
  const diff = Math.max(0, endMin - startMin);
  const h = Math.floor(diff / 60);
  const m = diff % 60;
  if (!m) return `${h}h`;
  return h ? `${h}h ${m}m` : `${m}m`;
}

function formatDaysSummary(days) {
  const uniq = [...new Set(days)].filter((d) => d >= 0 && d <= 6).sort((a, b) => a - b);
  if (!uniq.length) return "No days";
  if (uniq.length === 7) return "Every day";
  const runs = [];
  let start = uniq[0];
  let prev = uniq[0];
  for (let i = 1; i < uniq.length; i++) {
    if (uniq[i] === prev + 1) {
      prev = uniq[i];
    } else {
      runs.push([start, prev]);
      start = uniq[i];
      prev = uniq[i];
    }
  }
  runs.push([start, prev]);
  return runs
    .map(([a, b]) => (b - a >= 2 || (a === 5 && b === 6) ? `${DAY_SHORT[a]}–${DAY_SHORT[b]}` : a === b ? DAY_SHORT[a] : `${DAY_SHORT[a]}, ${DAY_SHORT[b]}`))
    .join(", ");
}

function setWeekFilter(next) {
  weekFilter = ["all", "sajid", "flaka", "free"].includes(next) ? next : "all";
  const bar = $("#week-filters");
  if (bar) {
    bar.dataset.weekFilter = weekFilter;
    slideChoice(bar, [...bar.querySelectorAll("[data-week-filter]")], weekFilter, "weekFilter");
  }
  renderWeek();
}

function renderScheduleDayPills() {
  document.querySelectorAll("#schedule-day-pills [data-pick-day]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(selectedScheduleDays.has(Number(btn.dataset.pickDay))));
  });
}

function renderTplDayPills() {
  document.querySelectorAll("#tpl-day-pills [data-tpl-day]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(selectedTplDays.has(Number(btn.dataset.tplDay))));
  });
  updateTplPreviewHint();
}

function updateTplPreviewHint() {
  const hint = $("#tpl-time-hint");
  if (!hint) return;
  const days = [...selectedTplDays].sort((a, b) => a - b);
  if (!days.length) {
    hint.textContent = "Pick at least one day above.";
    return;
  }
  const startMin = parseTimeToMin($("#tpl-start").value);
  const endClockMin = parseTimeToMin($("#tpl-end").value);
  const isOvernight = endClockMin <= startMin;
  const endMin = isOvernight ? 1440 + endClockMin : endClockMin;
  const dur = formatDuration(startMin, endMin);
  const dayStr = formatDaysSummary(days);
  if (isOvernight) {
    const nextDay = days.length === 1 ? DAY_SHORT[(days[0] + 1) % 7] : "next morning";
    hint.textContent = `${dayStr} · ${formatMin(startMin)} → ${nextDay} ${formatMin(endClockMin)} (${dur} overnight)`;
  } else {
    hint.textContent = `${dayStr} · ${formatMin(startMin)}–${formatMin(endClockMin)} (${dur}/day)`;
  }
}

function weekBlocksFor(weekStart = activeWeekStart) {
  return (state.scheduleBlocks ?? []).filter((b) => b.weekStart === weekStart);
}

function projectedWeekSlices(weekStart = activeWeekStart) {
  const byDay = Array.from({ length: 7 }, () => []);
  const prevWeekStart = shiftIsoDate(weekStart, -7);

  // Project previous week's Sunday overnight shifts onto Monday morning
  for (const b of weekBlocksFor(prevWeekStart)) {
    if (b.dayOfWeek === 6 && b.endMin > 1440) {
      byDay[0].push({
        id: b.id,
        block: b,
        owner: b.owner,
        startMin: 0,
        endMin: Math.min(1440, b.endMin - 1440),
        continuesNext: false,
        fromPrev: true
      });
    }
  }

  for (const b of weekBlocksFor(weekStart)) {
    if (b.dayOfWeek < 0 || b.dayOfWeek > 6) continue;
    const isOvernight = b.endMin > 1440;
    byDay[b.dayOfWeek].push({
      id: b.id,
      block: b,
      owner: b.owner,
      startMin: b.startMin,
      endMin: isOvernight ? 1440 : b.endMin,
      continuesNext: isOvernight,
      fromPrev: false
    });
    if (isOvernight && b.dayOfWeek < 6) {
      byDay[b.dayOfWeek + 1].push({
        id: b.id,
        block: b,
        owner: b.owner,
        startMin: 0,
        endMin: Math.min(1440, b.endMin - 1440),
        continuesNext: false,
        fromPrev: true
      });
    }
  }

  for (const list of byDay) list.sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);
  return byDay;
}

function mergeIntervals(intervals) {
  if (!intervals.length) return [];
  const sorted = intervals
    .map(([s, e]) => [Math.max(0, s), Math.min(1440, e)])
    .filter(([s, e]) => e > s)
    .sort((a, b) => a[0] - b[0]);
  if (!sorted.length) return [];
  const merged = [sorted[0]];
  for (let i = 1; i < sorted.length; i++) {
    const prev = merged[merged.length - 1];
    if (sorted[i][0] <= prev[1]) prev[1] = Math.max(prev[1], sorted[i][1]);
    else merged.push(sorted[i]);
  }
  return merged;
}

function computeDayFreeSlots(slices) {
  const busy = mergeIntervals(slices.map((s) => [s.startMin, s.endMin]));
  const free = [];
  let cursor = FREE_START_MIN;
  for (const [s, e] of busy) {
    const cs = Math.max(FREE_START_MIN, s);
    const ce = Math.min(FREE_END_MIN, e);
    if (ce <= FREE_START_MIN || cs >= FREE_END_MIN) continue;
    if (cs > cursor) free.push({ startMin: cursor, endMin: cs });
    cursor = Math.max(cursor, ce);
  }
  if (cursor < FREE_END_MIN) free.push({ startMin: cursor, endMin: FREE_END_MIN });
  return free.filter((slot) => slot.endMin - slot.startMin >= MIN_FREE_WINDOW);
}

function computeDayClashes(slices) {
  const sajidSlices = slices.filter((s) => s.owner === "sajid");
  const flakaSlices = slices.filter((s) => s.owner === "flaka");
  const rawZones = [];
  const clashingIds = new Set();
  for (const sb of sajidSlices) {
    for (const fb of flakaSlices) {
      const start = Math.max(sb.startMin, fb.startMin);
      const end = Math.min(sb.endMin, fb.endMin);
      if (end > start) {
        rawZones.push([start, end]);
        clashingIds.add(sb.id);
        clashingIds.add(fb.id);
      }
    }
  }
  return { zones: mergeIntervals(rawZones), clashingIds };
}

function lanePercent(min) {
  const clamped = Math.max(LANE_START_MIN, Math.min(LANE_END_MIN, min));
  return ((clamped - LANE_START_MIN) / (LANE_END_MIN - LANE_START_MIN)) * 100;
}

function setScheduleOwner(owner) {
  scheduleBlockOwner = ["sajid", "flaka", "both"].includes(owner) ? owner : "sajid";
  const group = $("#schedule-owner-switch");
  group.dataset.owner = scheduleBlockOwner;
  slideChoice(group, [...group.querySelectorAll("[data-block-owner]")], scheduleBlockOwner, "blockOwner");
  $("#schedule-private-row").hidden = scheduleBlockOwner === "both";
  if (scheduleBlockOwner === "both") $("#schedule-private").checked = false;
}

function syncOvernightHint(autoDetect = false) {
  const startMin = parseTimeToMin($("#schedule-start").value);
  const endClockMin = parseTimeToMin($("#schedule-end").value);
  const checkbox = $("#schedule-overnight");
  if (autoDetect) {
    checkbox.checked = endClockMin <= startMin;
  }
  const days = [...selectedScheduleDays].sort((a, b) => a - b);
  const dow = days[0] ?? 0;
  const nextDay = days.length > 1 ? "next morning" : DAY_SHORT[(dow + 1) % 7];
  const dayLabel = formatDaysSummary(days);
  const hint = $("#schedule-overnight-hint");
  if (checkbox.checked) {
    hint.textContent = `Spills overnight into ${nextDay} until ${formatMin(endClockMin)}`;
  } else {
    hint.textContent = `${dayLabel} · ${formatMin(startMin)}–${formatMin(endClockMin)} (${formatDuration(startMin, endClockMin)})`;
  }
}

function openScheduleEditor(block = null, prefill = null) {
  editingBlockId = block?.id ?? null;
  editingBlockWeekStart = block?.weekStart ?? activeWeekStart;
  scheduleForm.reset();
  $("#schedule-error").textContent = "";
  $("#schedule-heading").textContent = editingBlockId ? "Edit block" : "Add to week";
  $("#delete-schedule-block").hidden = !editingBlockId;
  $("#schedule-days-caption").textContent = editingBlockId ? "Day" : "Days (tap one or more)";
  $("#schedule-day-presets").hidden = Boolean(editingBlockId);

  const owner = block?.owner ?? prefill?.owner ?? currentUserKey();
  setScheduleOwner(owner);
  $("#schedule-title").value = block?.title ?? prefill?.title ?? "";
  const defaultDow = block?.dayOfWeek ?? prefill?.dayOfWeek ?? ((new Date().getDay() + 6) % 7);
  selectedScheduleDays = new Set([defaultDow]);
  renderScheduleDayPills();

  const rawStart = block?.startMin ?? prefill?.startMin ?? 540;
  const rawEnd = block?.endMin ?? prefill?.endMin ?? 1020;
  const isOvernight = rawEnd > 1440;
  $("#schedule-start").value = formatMin(rawStart);
  $("#schedule-end").value = formatMin(isOvernight ? rawEnd - 1440 : rawEnd);
  $("#schedule-overnight").checked = isOvernight;
  $("#schedule-private").checked = Boolean(block?.isPrivate);
  syncOvernightHint(false);

  openDialog(scheduleDialog);
}

function describeTemplateBlocks(blocks) {
  if (!blocks.length) return "Empty";
  const dayStr = formatDaysSummary(blocks.map((b) => b.dayOfWeek));
  const first = blocks[0];
  const sameHours = blocks.every((b) => b.startMin === first.startMin && b.endMin === first.endMin);
  if (sameHours) {
    const timeStr = first.endMin > 1440
      ? `${formatMin(first.startMin)} → ${blocks.length === 1 ? DAY_SHORT[(first.dayOfWeek + 1) % 7] + " " : "+1d "}${formatMin(first.endMin - 1440)}`
      : `${formatMin(first.startMin)}–${formatMin(first.endMin)}`;
    return `${dayStr} · ${timeStr}`;
  }
  return `${dayStr} · ${blocks.length} ${blocks.length === 1 ? "shift" : "shifts"}`;
}

function renderTemplatesList() {
  const container = $("#templates-list");
  if (!container) return;
  const templates = state.scheduleTemplates ?? [];
  container.replaceChildren();
  if (!templates.length) {
    container.append(element("p", "settings-note", "No saved templates yet. Pick your days & hours above and tap Save & apply to week."));
    return;
  }
  for (const tpl of templates) {
    const row = element("div", "template-row");
    const top = element("div", "template-row-top");
    const info = element("div", "template-row-info");
    const title = element("strong");
    const dot = element("i");
    dot.style.cssText = `display:inline-block;width:8px;height:8px;border-radius:50%;background:var(${tpl.owner === "sajid" ? "--sajid-bar" : tpl.owner === "flaka" ? "--flaka-bar" : "--accent"});`;
    title.append(dot, document.createTextNode(tpl.name));

    const scopeLabel = tpl.owner === "sajid" ? "Sajid" : tpl.owner === "flaka" ? "Flaka" : "Together";
    const details = `${scopeLabel} · ${describeTemplateBlocks(tpl.blocks ?? [])}`;
    info.append(title, element("small", "", details));

    const delBtn = withIcon(element("button", "icon-button"), "trash");
    delBtn.type = "button";
    delBtn.setAttribute("aria-label", `Delete ${tpl.name}`);
    delBtn.dataset.deleteTemplate = tpl.id;
    top.append(info, delBtn);

    const actions = element("div", "template-row-actions");
    const applyOne = element("button", "primary", "Apply this week");
    applyOne.type = "button";
    applyOne.dataset.applyTemplate = tpl.id;
    applyOne.dataset.applyWeeks = "1";
    const applyFour = element("button", "subtle", "Next 4 weeks");
    applyFour.type = "button";
    applyFour.dataset.applyTemplate = tpl.id;
    applyFour.dataset.applyWeeks = "4";
    actions.append(applyOne, applyFour);

    row.append(top, actions);
    container.append(row);
  }
}

function openTemplatesDialog() {
  $("#template-error").textContent = "";
  $("#template-name-input").value = "";
  $("#template-scope-select").value = currentUserKey();
  selectedTplDays = new Set([0, 1, 2, 3, 4]);
  $("#tpl-start").value = "09:00";
  $("#tpl-end").value = "17:00";
  renderTplDayPills();
  renderTemplatesList();
  openDialog(templatesDialog);
}

function renderWeek() {
  const rangeLabel = $("#week-range-label");
  const freeChips = $("#week-free-chips");
  const daysEl = $("#week-days");
  if (!rangeLabel || !freeChips || !daysEl) return;

  const todayIso = nowDate();
  const thisMonday = mondayOfDate(new Date());
  rangeLabel.textContent = formatWeekRange(activeWeekStart);
  $("#week-range-btn").title = activeWeekStart === thisMonday ? "Current week" : "Tap to return to this week";

  const byDay = projectedWeekSlices(activeWeekStart);
  const hasAnySlices = byDay.some((list) => list.length > 0);
  const eyebrow = $(".week-free-eyebrow");

  // Compute shared free windows across the week (prioritising today onwards on current week)
  const freeSuggestions = [];
  const todayDow = activeWeekStart === thisMonday ? ((new Date().getDay() + 6) % 7) : 0;
  const dayOrder = activeWeekStart === thisMonday
    ? [...Array.from({ length: 7 - todayDow }, (_, i) => todayDow + i), ...Array.from({ length: todayDow }, (_, i) => i)]
    : [0, 1, 2, 3, 4, 5, 6];

  for (const dow of dayOrder) {
    const slots = computeDayFreeSlots(byDay[dow]);
    for (const slot of slots) {
      if (freeSuggestions.length >= (weekFilter === "free" ? 8 : 4)) break;
      freeSuggestions.push({ dow, ...slot });
    }
    if (freeSuggestions.length >= (weekFilter === "free" ? 8 : 4)) break;
  }

  freeChips.replaceChildren();
  if (weekFilter === "sajid" || weekFilter === "flaka") {
    const personLabel = weekFilter === "sajid" ? "Sajid’s hours" : "Flaka’s hours";
    if (eyebrow) eyebrow.innerHTML = `${icon("calendar")} ${personLabel}`;
    const personBlocks = weekBlocksFor(activeWeekStart).filter((b) => b.owner === weekFilter || b.owner === "both");
    const totalMin = personBlocks.reduce((acc, b) => acc + Math.max(0, b.endMin - b.startMin), 0);
    if (!personBlocks.length) {
      freeChips.append(element("p", "free-slot-empty", `Nothing logged for ${weekFilter === "sajid" ? "Sajid" : "Flaka"} this week — open all week.`));
    } else {
      const summaryText = `${describeTemplateBlocks(personBlocks)} · ${formatDuration(0, totalMin)} total`;
      freeChips.append(element("p", "free-slot-empty", summaryText));
    }
  } else {
    if (eyebrow) eyebrow.innerHTML = `${icon("spark")} Both free`;
    if (!hasAnySlices) {
      freeChips.append(element("p", "free-slot-empty", "Add your shifts or apply a template to instantly spot when you’re both free."));
    } else if (!freeSuggestions.length) {
      freeChips.append(element("p", "free-slot-empty", "Packed week — no 90+ minute shared windows left between 08:00 and 22:00."));
    } else {
      for (const slot of freeSuggestions) {
        const chip = element("button", "free-slot-chip");
        chip.type = "button";
        chip.dataset.planSlot = `${slot.dow}|${slot.startMin}|${slot.endMin}`;
        const isAllDay = slot.startMin <= FREE_START_MIN && slot.endMin >= FREE_END_MIN;
        const label = isAllDay ? "All day" : `${formatMin(slot.startMin)}–${formatMin(slot.endMin)}`;
        chip.append(element("strong", "", DAY_SHORT[slot.dow]), document.createTextNode(label));
        freeChips.append(chip);
      }
    }
  }

  daysEl.replaceChildren();

  for (let dow = 0; dow < 7; dow++) {
    const dayIso = shiftIsoDate(activeWeekStart, dow);
    const [, dm, dd] = dayIso.split("-").map(Number);
    const isToday = dayIso === todayIso;
    const allSlices = byDay[dow];
    const freeSlots = computeDayFreeSlots(allSlices);
    if (weekFilter === "free" && !freeSlots.length) continue;

    const slices = weekFilter === "sajid"
      ? allSlices.filter((s) => s.owner === "sajid" || s.owner === "both")
      : weekFilter === "flaka"
        ? allSlices.filter((s) => s.owner === "flaka" || s.owner === "both")
        : allSlices;

    const card = element("article", isToday ? "week-day-card is-today" : "week-day-card");
    card.dataset.weekDay = String(dow);

    const head = element("div", "week-day-head");
    const titleWrap = element("div", "week-day-title");
    titleWrap.append(
      element("strong", "", DAY_NAMES[dow]),
      element("small", "", `${dd} ${SHORT_MONTHS[dm - 1]}`)
    );
    if (isToday) titleWrap.append(element("span", "today-pill", "Today"));

    const { zones: clashZones, clashingIds } = computeDayClashes(slices);
    const viewFreeSlots = weekFilter === "sajid" || weekFilter === "flaka" ? computeDayFreeSlots(slices) : freeSlots;

    const right = element("div", "week-day-right");
    let tagText = "Open";
    if (clashZones.length && weekFilter === "all") {
      tagText = `${clashZones.length} ${clashZones.length === 1 ? "overlap" : "overlaps"}`;
    } else if (slices.length && viewFreeSlots.length) {
      const best = viewFreeSlots.reduce((a, b) => (b.endMin - b.startMin > a.endMin - a.startMin ? b : a));
      tagText = `Free ${formatMin(best.startMin)}–${formatMin(best.endMin)}`;
    } else if (slices.length) {
      tagText = "Busy";
    } else if (weekFilter === "free") {
      tagText = "Free all day";
    }
    const freeTag = element("span", clashZones.length && weekFilter === "all" ? "day-free-tag has-clash" : "day-free-tag", tagText);
    const addBtn = withIcon(element("button", "day-add-btn"), "plus");
    addBtn.type = "button";
    addBtn.dataset.addForDay = String(dow);
    addBtn.setAttribute("aria-label", `Add block to ${DAY_NAMES[dow]}`);
    right.append(freeTag, addBtn);
    head.append(titleWrap, right);
    card.append(head);

    if (slices.length && weekFilter !== "free") {
      // Visual 24-hour 2-lane clash bar (Top = Sajid blue, Bottom = Flaka slight pink)
      const lanes = element("div", "day-lanes");
      lanes.setAttribute("aria-hidden", "true");
      if (weekFilter === "all") {
        for (const [cs, ce] of clashZones) {
          const left = lanePercent(cs);
          const width = Math.max(1.5, lanePercent(ce) - left);
          const zone = element("span", "day-clash-zone");
          zone.style.left = `${left}%`;
          zone.style.width = `${width}%`;
          lanes.append(zone);
        }
      }

      const sajidLane = element("div", "day-lane");
      const flakaLane = element("div", "day-lane");
      for (const s of slices) {
        const left = lanePercent(s.startMin);
        const width = Math.max(2, lanePercent(s.endMin) - left);
        const edgeClass = s.continuesNext ? " continues-next" : s.fromPrev ? " from-prev" : "";
        if (s.owner === "sajid" || s.owner === "both") {
          const seg = element("span", (s.owner === "both" ? "day-lane-seg is-both" : "day-lane-seg is-sajid") + edgeClass);
          seg.style.left = `${left}%`;
          seg.style.width = `${width}%`;
          sajidLane.append(seg);
        }
        if (s.owner === "flaka" || s.owner === "both") {
          const seg = element("span", (s.owner === "both" ? "day-lane-seg is-both" : "day-lane-seg is-flaka") + edgeClass);
          seg.style.left = `${left}%`;
          seg.style.width = `${width}%`;
          flakaLane.append(seg);
        }
      }
      const scale = element("div", "day-lane-scale");
      scale.append(
        element("span", "", "00:00"),
        element("span", "", "06:00"),
        element("span", "", "12:00"),
        element("span", "", "18:00"),
        element("span", "", "24:00")
      );
      if (weekFilter === "sajid") lanes.append(sajidLane, scale);
      else if (weekFilter === "flaka") lanes.append(flakaLane, scale);
      else lanes.append(sajidLane, flakaLane, scale);
      card.append(lanes);

      const blockList = element("div", "day-blocks");
      for (const s of slices) {
        const b = s.block;
        const canSelect = weekSelectMode && !b.masked && b.weekStart === activeWeekStart;
        const isSelected = canSelect && selectedWeekBlockIds.has(b.id);
        const selectCls = weekSelectMode
          ? (canSelect ? (isSelected ? " is-selectable is-selected" : " is-selectable") : " is-unselectable")
          : "";
        const btn = element("button", `sched-block owner-${b.owner}${s.fromPrev ? " is-continuation" : ""}${selectCls}`);
        btn.type = "button";
        btn.dataset.editBlock = b.id;
        if (weekSelectMode) btn.setAttribute("aria-pressed", String(isSelected));

        const nextDayLabel = DAY_SHORT[(dow + 1) % 7];
        const prevDayLabel = DAY_SHORT[(dow + 6) % 7];
        const timeText = s.continuesNext
          ? `${formatMin(b.startMin)} → ${nextDayLabel} ${formatMin(b.endMin - 1440)}`
          : `${formatMin(s.startMin)}–${formatMin(s.endMin)}`;
        const titleText = s.fromPrev ? `${b.title} (from ${prevDayLabel})` : b.title;

        const main = element("span", "sched-block-main");
        if (weekSelectMode) {
          const check = withIcon(element("span", "sched-check"), "check");
          check.setAttribute("aria-hidden", "true");
          main.append(check);
        }
        main.append(
          element("span", "sched-block-time", timeText),
          element("span", "sched-block-title", titleText)
        );
        const meta = element("span", "sched-block-meta");
        if (weekFilter === "all" && clashingIds.has(b.id)) meta.append(element("span", "sched-clash-badge", "Clash"));
        if (b.isPrivate) meta.append(withIcon(element("span", "sched-lock-icon"), "lock"));
        if (!s.fromPrev) meta.append(element("span", "sched-duration", formatDuration(b.startMin, b.endMin)));
        const ownerName = b.owner === "sajid" ? "Sajid" : b.owner === "flaka" ? "Flaka" : "Together";
        meta.append(element("span", "sched-owner-tag", ownerName));

        btn.append(main, meta);
        blockList.append(btn);
      }
      card.append(blockList);
    } else if (weekFilter === "free") {
      const slotRow = element("div", "week-free-chips");
      for (const slot of freeSlots) {
        const chip = element("button", "free-slot-chip");
        chip.type = "button";
        chip.dataset.planSlot = `${dow}|${slot.startMin}|${slot.endMin}`;
        const isAllDay = slot.startMin <= FREE_START_MIN && slot.endMin >= FREE_END_MIN;
        chip.append(element("strong", "", isAllDay ? "All day" : `${formatMin(slot.startMin)}–${formatMin(slot.endMin)}`), document.createTextNode("Tap to plan"));
        slotRow.append(chip);
      }
      card.append(slotRow);
    } else {
      card.append(element("p", "day-open-note", "Open all day"));
    }

    daysEl.append(card);
  }
  syncWeekSelectUI();
}

/* ------------------------------------------------------------------
   Navigation, Theme & Fixed Unlock Screen (Uses state.anniversary!)
------------------------------------------------------------------ */

const NAV_TABS = ["home", "memories", "week", "map"];
function activePageTab() {
  if (location.hash === "#memories") return "memories";
  if (location.hash === "#week") return "week";
  return "home";
}

function updateBottomTabs(activeTab) {
  const bar = $("#bottom-tabs");
  if (!bar) return;
  const idx = Math.max(0, NAV_TABS.indexOf(activeTab));
  bar.style.setProperty("--tab-index", String(idx));
  bar.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.nav === activeTab));
  });
}

let lastPageTab = null;
function showCurrentPage(focus = false) {
  const page = activePageTab();
  const homeEl = $("#home");
  const memEl = $("#memories");
  const weekEl = $("#week");
  homeEl.hidden = page !== "home";
  memEl.hidden = page !== "memories";
  weekEl.hidden = page !== "week";
  document.body.classList.toggle("on-home", page === "home");
  updateBottomTabs(mapDialog.open ? "map" : page);

  const fab = $("#fab-add");
  if (fab) fab.setAttribute("aria-label", page === "week" ? "Add to week" : "Add memory");

  if (lastPageTab !== null && lastPageTab !== page && !motion.matches) {
    const incoming = page === "memories" ? memEl : page === "week" ? weekEl : homeEl;
    const forward = NAV_TABS.indexOf(page) > NAV_TABS.indexOf(lastPageTab);
    const animClass = forward ? "view-enter-forward" : "view-enter-back";
    incoming.classList.remove("view-enter-forward", "view-enter-back");
    void incoming.offsetWidth;
    incoming.classList.add(animClass);
  }
  lastPageTab = page;

  if (page !== "week" && weekSelectMode) exitWeekSelectMode();
  if (page === "memories") {
    requestAnimationFrame(() => scrollToYear(activeYear, false));
  } else if (page === "week") {
    renderWeek();
  }
  if (focus) {
    window.scrollTo(0, 0);
    const targetHeading = page === "memories" ? "#timeline-title" : page === "week" ? "#week-title" : "#home-title";
    $(targetHeading)?.focus({ preventScroll: true });
  }
  syncClock();
}

const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
let preferredTheme;
try { preferredTheme = localStorage.getItem("all-our-days-theme"); } catch {}

function applyTheme() {
  const theme = preferredTheme ?? "dark";
  document.documentElement.dataset.theme = theme;
  const toggle = $("#theme-toggle");
  const label = theme === "dark" ? "Switch to light theme" : "Switch to dark theme";
  toggle.setAttribute("aria-label", label);
  toggle.title = label;
  withIcon(toggle, theme === "dark" ? "sun" : "moon");
  $('meta[name="theme-color"]').content = theme === "dark" ? "#181116" : "#f6f0eb";
  const iconSrc = theme === "dark" ? "assets/icon-dark-180.png?v=3" : "assets/icon-light-180.png?v=3";
  document.querySelectorAll(".sf-logo-img").forEach((img) => { img.src = iconSrc; });
  const touchIcon = $("#apple-touch-icon-link");
  if (touchIcon) touchIcon.href = iconSrc;
  syncLeafletTheme();
}

const entrance = $("#entrance");
const entranceForm = $("#entrance-form");
const entranceCode = $("#entrance-code");
const entranceDate = $("#entrance-date");
let unlockMode = "passcode";

function setUnlockMode(mode) {
  unlockMode = mode;
  const useDate = mode === "date";
  entranceCode.disabled = entranceCode.parentElement.hidden = useDate;
  entranceDate.disabled = entranceDate.parentElement.hidden = !useDate;
  entranceDate.required = useDate;
  $("#entrance-error").textContent = "";
  slideChoice($("#entrance-modes"), [...entrance.querySelectorAll("[data-unlock-mode]")], mode, "unlockMode");
}

function isWithinUnlockGrace() {
  if (state.lockEnabled === false) return true;
  try {
    const unlockedAt = Number(sessionStorage.getItem(UNLOCK_STORAGE_KEY) || "0");
    return unlockedAt > 0 && (Date.now() - unlockedAt) < UNLOCK_GRACE_MS;
  } catch {
    return false;
  }
}

function revealVault(animate = true) {
  try { sessionStorage.setItem(UNLOCK_STORAGE_KEY, String(Date.now())); } catch {}
  entranceForm.reset();
  $("#entrance-error").textContent = "";
  entrance.hidden = true;
  const shell = $("#app-shell");
  shell.hidden = shell.inert = false;
  syncSettingsVisibility();
  if (animate && !motion.matches) {
    shell.animate([{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], {
      duration: 340,
      easing: "cubic-bezier(.22,1,.36,1)"
    });
  }
  showCurrentPage(animate);
  if (cloudMode && cloudUser) startBackgroundSync();
  if (pendingPushMemoryId) {
    const id = pendingPushMemoryId;
    pendingPushMemoryId = null;
    setTimeout(() => handlePushTarget(id), 120);
  }
}

function lockJournal() {
  try { sessionStorage.removeItem(UNLOCK_STORAGE_KEY); } catch {}
  for (const dialog of document.querySelectorAll("dialog[open]")) dialog.close();
  const shell = $("#app-shell");
  shell.inert = shell.hidden = true;
  entranceForm.reset();
  setUnlockMode("passcode");
  refreshEntranceBackdrop();
  entrance.hidden = false;
  entranceCode.focus({ preventScroll: true });
  syncClock();
}

function checkUnlock() {
  const saved = state.anniversary || DEFAULT_ANNIVERSARY;
  const [year, month, day] = saved.split("-");
  const expectedCode = `${day}${month}${year}`;
  return unlockMode === "date"
    ? entranceDate.value === saved
    : entranceCode.value.trim() === expectedCode;
}

/* ------------------------------------------------------------------
   Event Listeners
------------------------------------------------------------------ */

document.querySelectorAll("[data-icon]").forEach((node) => withIcon(node, node.dataset.icon));
$("#known-places").append(...Object.keys(knownPlaces).map((name) => new Option(name)));
applyTheme();
systemTheme.addEventListener("change", applyTheme);
window.addEventListener("hashchange", () => showCurrentPage(true));
document.addEventListener("visibilitychange", () => {
  syncClock();
  if (document.hidden) {
    if (pendingHeartDelta > 0) flushHeartTaps(true);
    return;
  }
  if (!$("#app-shell").hidden) {
    if (cloudMode && cloudUser) syncWithCloud(false);
    else if (!cloudMode && state.lockEnabled !== false && !isWithinUnlockGrace()) lockJournal();
  }
});
window.addEventListener("pagehide", () => {
  if (pendingHeartDelta > 0) flushHeartTaps(true);
});

window.addEventListener("online", () => {
  updateOnlineIndicator(false);
  if (cloudMode && cloudUser && !$("#app-shell").hidden) {
    flushOfflineQueue(true).then(() => syncWithCloud(false));
    if (pendingHeartDelta > 0) flushHeartTaps(false);
  }
});
window.addEventListener("offline", () => {
  updateOnlineIndicator(false);
  notify("You’re offline · vault stays readable & edits will sync later");
});

$("#theme-toggle").addEventListener("click", () => {
  preferredTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("all-our-days-theme", preferredTheme); } catch {}
  applyTheme();
});

let unlockingNow = false;
async function submitEntrance() {
  if (unlockingNow) return;
  if (cloudMode) {
    const passcode = unlockMode === "date" ? entranceDate.value : entranceCode.value.trim();
    if (!passcode) return;
    unlockingNow = true;
    $("#unlock-app").disabled = true;
    $("#entrance-error").textContent = "";
    try {
      const res = await apiFetch("/api/auth/passcode", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: selectedWho, passcode })
      });
      await finishCloudSignIn(res.user);
    } catch (err) {
      $("#entrance-error").textContent = err?.message || "That date didn’t open the vault. Try again.";
      (unlockMode === "date" ? entranceDate : entranceCode).focus();
    } finally {
      unlockingNow = false;
      $("#unlock-app").disabled = false;
    }
    return;
  }

  if (!checkUnlock()) {
    $("#entrance-error").textContent = "That date didn’t unlock the vault. Try again.";
    (unlockMode === "date" ? entranceDate : entranceCode).focus();
    return;
  }
  revealVault(true);
}

entranceCode.addEventListener("input", () => {
  $("#entrance-error").textContent = "";
  if (entranceCode.value.length === 8) {
    if (cloudMode) submitEntrance();
    else if (checkUnlock()) revealVault(true);
  }
});

entranceForm.addEventListener("submit", (event) => {
  event.preventDefault();
  submitEntrance();
});

document.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.hasAttribute("data-close")) {
    if (!busy && !photoTask) closeDialog(button.closest("dialog"));
  } else if (button.dataset.nav) {
    const target = button.dataset.nav;
    if (target === "map") {
      openMap();
    } else if (target === "memories") {
      if (mapDialog.open) closeDialog(mapDialog, true);
      updateBottomTabs("memories");
      if (location.hash !== "#memories") location.hash = "#memories";
    } else if (target === "week") {
      if (mapDialog.open) closeDialog(mapDialog, true);
      updateBottomTabs("week");
      if (location.hash !== "#week") location.hash = "#week";
    } else {
      if (mapDialog.open) closeDialog(mapDialog, true);
      updateBottomTabs("home");
      if (location.hash) location.hash = "";
    }
  } else if (button.dataset.weekFilter) {
    setWeekFilter(button.dataset.weekFilter);
  } else if (button.dataset.pickDay) {
    const dow = Number(button.dataset.pickDay);
    if (editingBlockId) {
      selectedScheduleDays = new Set([dow]);
    } else if (selectedScheduleDays.has(dow)) {
      if (selectedScheduleDays.size > 1) selectedScheduleDays.delete(dow);
    } else {
      selectedScheduleDays.add(dow);
    }
    renderScheduleDayPills();
    syncOvernightHint(false);
  } else if (button.dataset.tplDay) {
    const dow = Number(button.dataset.tplDay);
    if (selectedTplDays.has(dow)) {
      if (selectedTplDays.size > 1) selectedTplDays.delete(dow);
    } else {
      selectedTplDays.add(dow);
    }
    renderTplDayPills();
  } else if (button.dataset.dayPreset) {
    const [target, mode] = button.dataset.dayPreset.split(":");
    const next = mode === "weekdays" ? [0, 1, 2, 3, 4] : mode === "weekend" ? [5, 6] : [0, 1, 2, 3, 4, 5, 6];
    if (target === "tpl") {
      selectedTplDays = new Set(next);
      renderTplDayPills();
    } else {
      selectedScheduleDays = new Set(next);
      renderScheduleDayPills();
      syncOvernightHint(false);
    }
  } else if (button.dataset.weekStep) {
    exitWeekSelectMode();
    activeWeekStart = shiftIsoDate(activeWeekStart, Number(button.dataset.weekStep) * 7);
    renderWeek();
  } else if (button.id === "week-range-btn") {
    exitWeekSelectMode();
    activeWeekStart = mondayOfDate(new Date());
    renderWeek();
    notify("Back to this week");
  } else if (button.id === "week-select-btn") {
    weekSelectMode = !weekSelectMode;
    selectedWeekBlockIds.clear();
    renderWeek();
  } else if (button.id === "week-select-done") {
    exitWeekSelectMode();
    renderWeek();
  } else if (button.id === "week-select-all") {
    const editable = editableWeekBlocks();
    if (selectedWeekBlockIds.size === editable.length) {
      selectedWeekBlockIds.clear();
    } else {
      selectedWeekBlockIds = new Set(editable.map((b) => b.id));
    }
    renderWeek();
  } else if (button.id === "week-delete-selected") {
    deleteSelectedWeekBlocks();
  } else if (button.dataset.jumpDay) {
    const dayCard = document.querySelector(`[data-week-day="${button.dataset.jumpDay}"]`);
    dayCard?.scrollIntoView({ block: "nearest", behavior: motion.matches ? "instant" : "smooth" });
  } else if (button.dataset.addForDay) {
    openScheduleEditor(null, { dayOfWeek: Number(button.dataset.addForDay) });
  } else if (button.dataset.planSlot) {
    const [dow, sMin, eMin] = button.dataset.planSlot.split("|").map(Number);
    openScheduleEditor(null, {
      owner: "both",
      dayOfWeek: dow,
      startMin: sMin,
      endMin: Math.min(eMin, sMin + 180)
    });
  } else if (button.dataset.editBlock) {
    const block = (state.scheduleBlocks ?? []).find((b) => b.id === button.dataset.editBlock);
    if (!block) return;
    if (block.masked) {
      notify("Private block — only the owner can edit");
      return;
    }
    if (weekSelectMode) {
      if (block.weekStart !== activeWeekStart) {
        notify("Switch to the previous week to delete that overnight shift");
        return;
      }
      if (selectedWeekBlockIds.has(block.id)) selectedWeekBlockIds.delete(block.id);
      else selectedWeekBlockIds.add(block.id);
      renderWeek();
      return;
    }
    openScheduleEditor(block);
  } else if (button.dataset.blockOwner) {
    setScheduleOwner(button.dataset.blockOwner);
  } else if (button.dataset.quickShift) {
    const [title, startStr, endStr, overnightFlag] = button.dataset.quickShift.split("|");
    if (!$("#schedule-title").value.trim()) $("#schedule-title").value = title;
    $("#schedule-start").value = startStr;
    $("#schedule-end").value = endStr;
    $("#schedule-overnight").checked = overnightFlag === "1";
    syncOvernightHint(false);
  } else if (button.dataset.open === "templates") {
    openTemplatesDialog();
  } else if (button.dataset.applyTemplate) {
    applyScheduleTemplate(button.dataset.applyTemplate, Number(button.dataset.applyWeeks) || 1);
  } else if (button.dataset.deleteTemplate) {
    deleteScheduleTemplate(button.dataset.deleteTemplate);
  } else if (button.dataset.mapPreset) {
    applyMapPreset(button.dataset.mapPreset, true);
  } else if (button.dataset.open === "map") {
    openMap();
  } else if (button.dataset.open === "settings") {
    openSettings();
  } else if (button.dataset.open === "years") {
    openYearIndex();
  } else if (button.dataset.open === "search") {
    openSearch("all");
  } else if (button.dataset.open === "activity") {
    openActivity();
  } else if (button.dataset.activityFilter) {
    activityFilter = button.dataset.activityFilter;
    document.querySelectorAll("[data-activity-filter]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.activityFilter === activityFilter));
    });
    renderActivityList();
  } else if (button.id === "clear-activity-btn") {
    clearActivityNotifications();
  } else if (button.dataset.activityMemory) {
    closeDialog(activityDialog, true);
    const target = state.memories.find((m) => m.id === button.dataset.activityMemory);
    if (target) {
      hasUserNavigatedYear = true;
      if (location.hash !== "#memories") location.hash = "#memories";
      scrollToYear(dateParts(target.date)[0], false);
      openMemory(target.id);
    }
  } else if (button.dataset.filter) {
    if (button.dataset.filter !== filter) {
      filter = button.dataset.filter;
      renderTimeline(activeYear);
    }
  } else if (button.dataset.homeStep) {
    homeCarousel.step(Number(button.dataset.homeStep));
  } else if (button.dataset.yearStep) {
    const next = yearList[yearList.indexOf(activeYear) + Number(button.dataset.yearStep)];
    if (next) {
      hasUserNavigatedYear = true;
      scrollToYear(next, true);
    }
  } else if (button.dataset.stripYear) {
    if (Date.now() < suppressStripClickUntil) return;
    hasUserNavigatedYear = true;
    scrollToYear(Number(button.dataset.stripYear), true);
  } else if (button.dataset.jumpYear) {
    hasUserNavigatedYear = true;
    closeDialog(yearsDialog);
    scrollToYear(Number(button.dataset.jumpYear), true);
  } else if (button.dataset.who) {
    setSelectedWho(button.dataset.who);
  } else if (button.dataset.unlockMode) {
    setUnlockMode(button.dataset.unlockMode);
  } else if (button.dataset.action === "lock") {
    lockJournal();
  } else if (button.dataset.readMemory) {
    openMemory(button.dataset.readMemory);
  } else if (button.dataset.action === "add") {
    if (activePageTab() === "week") openScheduleEditor();
    else openEditor(null, activeYear);
  } else if (button.dataset.addForYear) {
    openEditor(null, Number(button.dataset.addForYear));
  } else if (button.dataset.format) {
    letterDraft = button.dataset.format === "letter";
    renderEditorFormat();
    saveEditorDraft();
  } else if (button.dataset.pickSeason) {
    const [, hiddenSeason] = $("#date-fields").children;
    if (hiddenSeason) hiddenSeason.value = button.dataset.pickSeason;
    renderSeasonPills(button.dataset.pickSeason);
  } else if (button.dataset.searchChip) {
    searchChip = button.dataset.searchChip;
    document.querySelectorAll("[data-search-chip]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.searchChip === searchChip));
    });
    renderSearchResults();
  } else if (button.dataset.searchMemory) {
    searchDialog.close();
    const target = state.memories.find((m) => m.id === button.dataset.searchMemory);
    if (target) {
      if (location.hash !== "#memories") location.hash = "#memories";
      scrollToYear(dateParts(target.date)[0], false);
      openMemory(target.id);
    }
  } else if (button.dataset.placePin) {
    selectMapPlace(button.dataset.placePin);
  } else if (button.dataset.placeMemory) {
    mapDialog.close();
    openMemory(button.dataset.placeMemory);
  } else if (button.id === "heart-score" || button.id === "heart-streak-pill") {
    openHeartHistory();
  } else if (button.id === "open-trash-btn") {
    closeDialog(settings, true);
    openTrash();
  } else if (button.dataset.restoreMemory) {
    restoreDeletedMemory(button.dataset.restoreMemory);
  } else if (button.id === "push-toggle-btn") {
    togglePushNotifications();
  } else if (button.id === "push-test-btn") {
    sendTestPush();
  } else if (button.id === "make-cover-photo-btn") {
    if (!photoTask && !busy && selectedPhotoIndex > 0 && selectedPhotoIndex < draftPhotos.length) {
      const [picked] = draftPhotos.splice(selectedPhotoIndex, 1);
      draftPhotos.unshift(picked);
      selectedPhotoIndex = 0;
      renderDraftPhotos();
      notify("Set as cover photo");
    }
  }
});

$("#surprise-memory").addEventListener("click", () => {
  const pool = filteredMemories();
  if (!pool.length) return;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  yearsDialog.close();
  scrollToYear(dateParts(pick.date)[0], false);
  openMemory(pick.id);
});

$("#open-anniversary-reel").addEventListener("click", () => openSearch("anniversary"));
$("#dismiss-anniversary-banner").addEventListener("click", () => {
  sessionStorage.setItem(`memories-sf-anniv-dismissed-${new Date().getFullYear()}`, "1");
  $("#anniversary-banner").hidden = true;
});

$("#search-input").addEventListener("input", renderSearchResults);
$("#lookup-place-btn").addEventListener("click", lookupPlaceCoordinates);

// Smart live place autocomplete in Memory Editor
(() => {
  const input = $("#memory-place");
  const sugBox = $("#place-suggestions");
  if (!input || !sugBox) return;
  let timer = 0;
  let reqSeq = 0;
  const pick = (item) => {
    input.value = item.name;
    $("#memory-latitude").value = item.lat.toFixed(5);
    $("#memory-longitude").value = item.lng.toFixed(5);
    sugBox.hidden = true;
    syncPlacePinBadge();
  };
  input.addEventListener("input", () => {
    $("#memory-latitude").value = "";
    $("#memory-longitude").value = "";
    syncPlacePinBadge();
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) {
      sugBox.hidden = true;
      return;
    }
    const local = localPlaceMatches(q);
    renderPlaceSuggestions(sugBox, local, pick);
    const seq = ++reqSeq;
    timer = setTimeout(async () => {
      try {
        const remote = await fetchNominatimPlaces(q, 4);
        if (seq !== reqSeq || document.activeElement !== input) return;
        const merged = [...local];
        const seen = new Set(local.map((p) => normalizePlaceText(p.name)));
        for (const r of remote) {
          const k = normalizePlaceText(r.name);
          if (!seen.has(k)) {
            seen.add(k);
            merged.push(r);
          }
        }
        renderPlaceSuggestions(sugBox, merged.slice(0, 5), pick);
      } catch {}
    }, 340);
  });
  input.addEventListener("blur", () => {
    setTimeout(() => { sugBox.hidden = true; }, 160);
  });
})();

// Smart "Type any area & go there" search bar on Places Map
(() => {
  const searchForm = $("#map-search-form");
  const input = $("#map-search-input");
  const sugBox = $("#map-search-suggestions");
  const goBtn = $("#map-search-go");
  if (!searchForm || !input || !sugBox) return;
  let timer = 0;
  let reqSeq = 0;
  let latestMatches = [];

  input.addEventListener("input", () => {
    clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) {
      latestMatches = [];
      sugBox.hidden = true;
      return;
    }
    latestMatches = localPlaceMatches(q);
    renderPlaceSuggestions(sugBox, latestMatches, goToSearchedArea);
    const seq = ++reqSeq;
    timer = setTimeout(async () => {
      try {
        const remote = await fetchNominatimPlaces(q, 5);
        if (seq !== reqSeq) return;
        const merged = [...latestMatches];
        const seen = new Set(latestMatches.map((p) => normalizePlaceText(p.name)));
        for (const r of remote) {
          const k = normalizePlaceText(r.name);
          if (!seen.has(k)) {
            seen.add(k);
            merged.push(r);
          }
        }
        latestMatches = merged.slice(0, 5);
        renderPlaceSuggestions(sugBox, latestMatches, goToSearchedArea);
      } catch {}
    }, 320);
  });

  input.addEventListener("blur", () => {
    setTimeout(() => { sugBox.hidden = true; }, 160);
  });

  searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    if (latestMatches.length) {
      goToSearchedArea(latestMatches[0]);
      return;
    }
    const local = localPlaceMatches(q);
    if (local.length) {
      goToSearchedArea(local[0]);
      return;
    }
    if (goBtn) goBtn.disabled = true;
    try {
      const remote = await fetchNominatimPlaces(q, 3);
      if (remote.length) goToSearchedArea(remote[0]);
      else notify("Area not found — try adding a town or postcode");
    } catch {
      notify("Could not search that area right now");
    } finally {
      if (goBtn) goBtn.disabled = false;
    }
  });
})();
mapDialog.addEventListener("close", () => {
  updateBottomTabs(activePageTab());
});

async function applyScheduleTemplate(tplId, weekCount = 1) {
  if (busy) return;
  const tpl = (state.scheduleTemplates ?? []).find((t) => t.id === tplId);
  if (!tpl) return;
  const count = Math.max(1, Math.min(8, Number(weekCount) || 1));
  const weekStarts = Array.from({ length: count }, (_, i) => shiftIsoDate(activeWeekStart, i * 7));
  const weekSet = new Set(weekStarts);
  setBusy(true);
  try {
    if (cloudMode && cloudUser) {
      const res = await cloudApplyScheduleTemplate(tplId, weekStarts);
      await persist((latest) => ({
        ...latest,
        scheduleBlocks: [
          ...(latest.scheduleBlocks ?? []).filter((b) => !weekSet.has(b.weekStart)),
          ...(res.blocks ?? [])
        ]
      }));
    } else {
      const ownersToReplace = tpl.owner === "both"
        ? [...new Set((tpl.blocks ?? []).map((b) => b.owner))]
        : [tpl.owner];
      const fresh = [];
      for (const wk of weekStarts) {
        for (const b of tpl.blocks ?? []) {
          fresh.push({
            id: makeId("blk"),
            weekStart: wk,
            dayOfWeek: b.dayOfWeek,
            startMin: b.startMin,
            endMin: b.endMin,
            owner: b.owner,
            title: b.title,
            isPrivate: Boolean(b.isPrivate),
            masked: false
          });
        }
      }
      await persist((latest) => ({
        ...latest,
        scheduleBlocks: [
          ...(latest.scheduleBlocks ?? []).filter((b) => !(weekSet.has(b.weekStart) && ownersToReplace.includes(b.owner))),
          ...fresh
        ]
      }));
    }
    closeDialog(templatesDialog);
    renderWeek();
    const firstDow = Math.min(...(tpl.blocks ?? []).map((b) => b.dayOfWeek));
    if (Number.isFinite(firstDow)) {
      requestAnimationFrame(() => {
        document.querySelector(`[data-week-day="${firstDow}"]`)?.scrollIntoView({
          block: "center",
          behavior: motion.matches ? "instant" : "smooth"
        });
      });
    }
    notify(count > 1 ? `Applied “${tpl.name}” across ${count} weeks` : `Applied “${tpl.name}” to ${formatWeekRange(activeWeekStart)}`);
  } catch (err) {
    $("#template-error").textContent = err?.message || "Couldn’t apply template right now.";
  } finally {
    setBusy(false);
  }
}

async function deleteScheduleTemplate(tplId) {
  if (busy) return;
  const tpl = (state.scheduleTemplates ?? []).find((t) => t.id === tplId);
  if (!tpl || !window.confirm(`Delete template “${tpl.name}”?`)) return;
  setBusy(true);
  try {
    if (cloudMode && cloudUser) await cloudDeleteScheduleTemplate(tplId);
    await persist((latest) => ({
      ...latest,
      scheduleTemplates: (latest.scheduleTemplates ?? []).filter((t) => t.id !== tplId)
    }));
    renderTemplatesList();
    notify("Template removed");
  } catch {
    $("#template-error").textContent = "Couldn’t delete template.";
  } finally {
    setBusy(false);
  }
}

$("#schedule-start").addEventListener("change", () => syncOvernightHint(true));
$("#schedule-end").addEventListener("change", () => syncOvernightHint(true));
$("#schedule-overnight").addEventListener("change", () => syncOvernightHint(false));
$("#tpl-start").addEventListener("change", updateTplPreviewHint);
$("#tpl-end").addEventListener("change", updateTplPreviewHint);

scheduleForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy) return;
  const title = $("#schedule-title").value.trim();
  const days = [...selectedScheduleDays].sort((a, b) => a - b);
  const startMin = parseTimeToMin($("#schedule-start").value);
  const endClockMin = parseTimeToMin($("#schedule-end").value);
  const isOvernight = $("#schedule-overnight").checked || endClockMin <= startMin;
  const endMin = isOvernight ? 1440 + endClockMin : endClockMin;
  if (!title) {
    $("#schedule-error").textContent = "Add a label for this block.";
    $("#schedule-title").focus();
    return;
  }
  if (!days.length) {
    $("#schedule-error").textContent = "Pick at least one day.";
    return;
  }
  if (endMin <= startMin || endMin > 2880) {
    $("#schedule-error").textContent = "Choose a valid start and end time.";
    return;
  }

  const targetWeek = editingBlockWeekStart ?? activeWeekStart;
  const isPrivate = scheduleBlockOwner === "both" ? false : $("#schedule-private").checked;
  const records = editingBlockId
    ? [{ id: editingBlockId, weekStart: targetWeek, dayOfWeek: days[0], startMin, endMin, owner: scheduleBlockOwner, title, isPrivate, masked: false }]
    : days.map((dow) => ({ id: makeId("blk"), weekStart: targetWeek, dayOfWeek: dow, startMin, endMin, owner: scheduleBlockOwner, title, isPrivate, masked: false }));

  setBusy(true);
  try {
    if (cloudMode && cloudUser) {
      await Promise.all(records.map(async (rec) => {
        const saved = await cloudUpsertScheduleBlock(rec);
        Object.assign(rec, saved.block);
      }));
    }
    const ids = new Set(records.map((r) => r.id));
    await persist((latest) => ({
      ...latest,
      scheduleBlocks: [...(latest.scheduleBlocks ?? []).filter((b) => !ids.has(b.id)), ...records]
    }));
    closeDialog(scheduleDialog);
    renderWeek();
    notify(editingBlockId ? "Block updated" : `Added to ${formatDaysSummary(days)}`);
  } catch (err) {
    $("#schedule-error").textContent = err?.message || "Couldn’t save block right now.";
  } finally {
    setBusy(false);
  }
});

$("#delete-schedule-block").addEventListener("click", async () => {
  if (busy || !editingBlockId) return;
  setBusy(true);
  try {
    if (cloudMode && cloudUser) await cloudDeleteScheduleBlock(editingBlockId);
    await persist((latest) => ({
      ...latest,
      scheduleBlocks: (latest.scheduleBlocks ?? []).filter((b) => b.id !== editingBlockId)
    }));
    closeDialog(scheduleDialog);
    renderWeek();
    notify("Block deleted");
  } catch (err) {
    $("#schedule-error").textContent = err?.message || "Couldn’t delete block.";
  } finally {
    setBusy(false);
  }
});

async function saveAndMaybeApplyTemplate(name, scope, blocks, applyNow) {
  const tpl = { id: makeId("tpl"), name, owner: scope, blocks };
  setBusy(true);
  try {
    if (cloudMode && cloudUser) {
      const saved = await cloudUpsertScheduleTemplate(tpl);
      Object.assign(tpl, saved.template);
    }
    await persist((latest) => ({
      ...latest,
      scheduleTemplates: [tpl, ...(latest.scheduleTemplates ?? []).filter((t) => t.id !== tpl.id)]
    }));
    $("#template-name-input").value = "";
    renderTemplatesList();
  } catch (err) {
    $("#template-error").textContent = err?.message || "Couldn’t save template.";
    setBusy(false);
    return;
  }
  setBusy(false);
  if (applyNow) {
    await applyScheduleTemplate(tpl.id, 1);
  } else {
    notify(`Saved template “${name}”`);
  }
}

$("#template-save-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy) return;
  $("#template-error").textContent = "";
  const name = $("#template-name-input").value.trim();
  const scope = $("#template-scope-select").value;
  const days = [...selectedTplDays].sort((a, b) => a - b);
  if (!name) {
    $("#template-error").textContent = "Give this template a name (e.g. Mon–Fri 9–5).";
    return;
  }
  if (!days.length) {
    $("#template-error").textContent = "Pick at least one day.";
    return;
  }
  const startMin = parseTimeToMin($("#tpl-start").value);
  const endClockMin = parseTimeToMin($("#tpl-end").value);
  const endMin = endClockMin <= startMin ? 1440 + endClockMin : endClockMin;
  const blocks = days.map((dow) => ({
    dayOfWeek: dow,
    startMin,
    endMin,
    owner: scope,
    title: name,
    isPrivate: false
  }));
  await saveAndMaybeApplyTemplate(name, scope, blocks, true);
});

$("#tpl-copy-week-btn").addEventListener("click", async () => {
  if (busy) return;
  $("#template-error").textContent = "";
  const name = $("#template-name-input").value.trim() || `Week (${formatWeekRange(activeWeekStart)})`;
  const scope = $("#template-scope-select").value;
  const sourceBlocks = weekBlocksFor(activeWeekStart)
    .filter((b) => !b.masked && (scope === "both" || b.owner === scope))
    .map((b) => ({
      dayOfWeek: b.dayOfWeek,
      startMin: b.startMin,
      endMin: b.endMin,
      owner: b.owner,
      title: b.title,
      isPrivate: Boolean(b.isPrivate)
    }));
  if (!sourceBlocks.length) {
    $("#template-error").textContent = `No ${scope === "both" ? "" : `${scope === "sajid" ? "Sajid" : "Flaka"} `}blocks in this week yet to copy.`;
    return;
  }
  await saveAndMaybeApplyTemplate(name, scope, sourceBlocks, false);
});
$("#edit-memory").addEventListener("click", () => openEditor(selectedMemory));

$("#add-partner-note").addEventListener("click", () => {
  if (!selectedMemory) return;
  const noteAuthor = selectedMemory.partnerNote?.author ?? partnerFor(selectedMemory.author);
  $("#partner-note-label").textContent = `${noteAuthor}’s note`;
  $("#partner-note-input").value = selectedMemory.partnerNote?.text ?? "";
  $("#add-partner-note").hidden = true;
  $("#partner-note-form").hidden = false;
  $("#partner-note-input").focus();
});

$("#cancel-partner-note").addEventListener("click", () => {
  if (selectedMemory) renderPartnerNote(selectedMemory);
});

$("#partner-note-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!selectedMemory || busy) return;
  const text = $("#partner-note-input").value.trim();
  const noteAuthor = selectedMemory.partnerNote?.author ?? partnerFor(selectedMemory.author);
  const partnerNote = text ? { author: noteAuthor, text } : null;
  setBusy(true);
  let queuedOffline = false;
  try {
    if (cloudMode && cloudUser) {
      if (navigator.onLine === false) {
        queuedOffline = true;
      } else {
        try {
          await cloudSavePartnerNote(selectedMemory.id, partnerNote);
        } catch (err) {
          if (isNetworkError(err)) queuedOffline = true;
          else throw err;
        }
      }
    }
    const nowIso = new Date().toISOString();
    await persist((latest) => ({
      ...latest,
      memories: latest.memories.map((entry) => (entry.id === selectedMemory.id ? { ...entry, partnerNote, updatedAt: nowIso } : entry))
    }));
    if (queuedOffline) {
      await enqueueOfflineOp({ type: "partner_note", id: selectedMemory.id, partnerNote });
    }
    selectedMemory = state.memories.find((m) => m.id === selectedMemory.id);
    renderPartnerNote(selectedMemory);
    renderTimeline(activeYear);
    refreshActivityBadge();
    notify(queuedOffline ? "Saved offline · will sync when back online" : (text ? "Note added" : "Note removed"));
  } catch {
    notify("Could not save note");
  } finally {
    setBusy(false);
  }
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (!busy && !photoTask) closeDialog(dialog);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && dialog.classList.contains("sheet") && !busy && !photoTask) {
      closeDialog(dialog);
    }
  });
  dialog.addEventListener("close", syncSheetScale);
});

form.addEventListener("input", saveEditorDraft);

$("#photo-caption-input")?.addEventListener("input", (event) => {
  const ref = draftPhotos[selectedPhotoIndex];
  if (!ref) return;
  const val = event.target.value;
  if (val.trim()) draftCaptions[ref] = val;
  else delete draftCaptions[ref];
});

form.addEventListener("change", (event) => {
  if (event.target.name !== "precision") return;
  const previous = editorDate(activePrecision);
  dateDrafts.set(activePrecision, previous);
  const [previousYear, previousMonth] = dateParts(previous);
  const guessedYear = previousYear || activeYear || CURRENT_YEAR;
  const mode = event.target.value;
  const remembered = dateDrafts.get(mode);
  const date = remembered && dateParts(remembered)[0] === guessedYear
    ? remembered
    : { mode, year: guessedYear, month: previousMonth || 1, season: "Summer" };
  renderDateFields(date);
  activePrecision = mode;
});

$("#apply-exif-date").addEventListener("click", () => {
  if (!detectedExifDate) return;
  activePrecision = "day";
  form.elements.precision.value = "day";
  renderDateFields({ mode: "day", value: detectedExifDate });
  $("#exif-suggestion").hidden = true;
  notify("Photo date applied");
});

$("#photos").addEventListener("change", async (event) => {
  if (busy || photoTask) return;
  const files = Array.from(event.target.files);
  event.target.value = "";
  if (!files.length) return;
  const slots = MAX_PHOTOS - draftPhotos.length;
  $("#editor-error").textContent = files.length > slots ? `You can add up to ${MAX_PHOTOS} photos.` : "";
  $("#save-memory").disabled = true;

  // Read existing hashes to quietly catch duplicate uploads
  const existingHashes = new Set();
  if (database) {
    try {
      const all = await idbGetAllEntries("photos");
      for (const record of all.values()) if (record?.hash) existingHashes.add(record.hash);
    } catch {}
  }

  photoTask = (async () => {
    for (const file of files.slice(0, slots)) {
      try {
        if (!detectedExifDate) {
          const exif = await extractExifDate(file);
          if (exif) {
            detectedExifDate = exif;
            $("#exif-suggestion-text").textContent = `Photo date detected: ${dateLabel({ mode: "day", value: exif })}`;
            $("#exif-suggestion").hidden = false;
          }
        }
        const { ref, hash, duplicate } = await processPhotoFile(file);
        if (duplicate || (hash && existingHashes.has(hash))) {
          notify("Heads up: a matching photo is already in your vault");
        }
        if (hash) existingHashes.add(hash);
        draftPhotos.push(ref);
        if (letterDraft) {
          letterDraft = false;
          renderEditorFormat();
          notify("Switched to photo memory");
        } else {
          renderDraftPhotos();
        }
      } catch {
        $("#editor-error").textContent = "One or more photos couldn’t be opened. Try a JPG or PNG copy.";
      }
    }
  })();
  try { await photoTask; }
  finally {
    photoTask = null;
    $("#save-memory").disabled = false;
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (busy || photoTask) return;
  const title = $("#memory-input-title").value.trim();
  if (!title) {
    $("#editor-error").textContent = "Give this memory a title.";
    $("#memory-input-title").focus();
    return;
  }
  const story = $("#memory-input-story").value.trim();
  if (letterDraft && !story) {
    $("#editor-error").textContent = "Write a few words for this letter.";
    $("#memory-input-story").focus();
    return;
  }
  let place;
  try { place = readPlaceFields(); }
  catch (error) {
    $("#memory-extras").open = true;
    $("#editor-error").textContent = error.message;
    return;
  }
  setBusy(true);
  // If user typed a place name without picking a pin, try quick auto-pinning so it lands on the map
  if (place && !pinned(place)) {
    try {
      const hits = await Promise.race([
        fetchNominatimPlaces(place.name, 1),
        new Promise((resolve) => setTimeout(() => resolve([]), 2400))
      ]);
      if (hits.length) place = { name: place.name, lat: hits[0].lat, lng: hits[0].lng };
    } catch {}
  }
  const existing = editingId ? state.memories.find((m) => m.id === editingId) : null;
  const nowIso = new Date().toISOString();
  const cleanCaptions = {};
  for (const ref of draftPhotos) {
    const cap = String(draftCaptions[ref] || "").trim().slice(0, 180);
    if (cap) cleanCaptions[ref] = cap;
  }
  const record = {
    id: editingId ?? makeId("mem"),
    title,
    story,
    date: editorDate(form.elements.precision.value),
    author: $("#memory-input-author").value,
    photos: [...draftPhotos],
    captions: cleanCaptions,
    place,
    milestone: $("#memory-milestone").checked,
    partnerNote: existing?.partnerNote ?? null,
    sample: false,
    createdAt: existing?.createdAt ?? nowIso,
    updatedAt: nowIso
  };
  let queuedOffline = false;
  try {
    if (cloudMode && cloudUser) {
      if (navigator.onLine === false || record.photos.some((ref) => ref.startsWith("idb:"))) {
        queuedOffline = true;
      } else {
        try {
          const saved = await cloudUpsertMemory(record);
          record.createdAt = saved.memory?.createdAt ?? record.createdAt;
          record.updatedAt = saved.memory?.updatedAt ?? nowIso;
        } catch (err) {
          if (isNetworkError(err)) queuedOffline = true;
          else throw err;
        }
      }
    }
    await persist((latest) => ({
      ...latest,
      memories: [...latest.memories.filter((entry) => entry.id !== record.id), record]
    }));
    if (queuedOffline) {
      await enqueueOfflineOp({ type: "upsert_memory", id: record.id, record });
    }
    clearEditorDraft();
    closeDialog(editor);
    if (reader.open) closeDialog(reader, true);
    filter = "all";
    hasUserNavigatedYear = true;
    const targetYear = dateParts(record.date)[0];
    refreshHome();
    renderTimeline(targetYear, record.id);
    refreshActivityBadge();
    if (location.hash !== "#memories") location.hash = "#memories";
    notify(queuedOffline
      ? "Saved offline · will sync when back online"
      : (record.photos.length ? `Saved to ${targetYear}` : `Letter saved to ${targetYear}`));
  } catch {
    $("#editor-error").textContent = "Couldn’t save the memory right now. Your draft is still here.";
  } finally {
    setBusy(false);
  }
});

$("#delete-memory").addEventListener("click", async () => {
  const promptText = cloudMode && cloudUser
    ? "Delete this memory for both Sajid and Flaka?"
    : "Delete this memory from this browser?";
  if (busy || photoTask || !editingId || !window.confirm(promptText)) return;
  setBusy(true);
  let queuedOffline = false;
  try {
    if (cloudMode && cloudUser) {
      if (navigator.onLine === false) {
        queuedOffline = true;
      } else {
        try {
          await cloudDeleteMemory(editingId);
        } catch (err) {
          if (isNetworkError(err)) queuedOffline = true;
          else throw err;
        }
      }
    }
    const deletedId = editingId;
    await persist((latest) => ({ ...latest, memories: latest.memories.filter((entry) => entry.id !== deletedId) }));
    if (queuedOffline) {
      await enqueueOfflineOp({ type: "delete_memory", id: deletedId });
    }
    closeDialog(editor);
    if (reader.open) closeDialog(reader, true);
    refreshHome();
    renderTimeline(activeYear);
    refreshActivityBadge();
    notify(queuedOffline ? "Deleted offline · will sync when back online" : "Memory deleted");
  } catch {
    $("#editor-error").textContent = "The memory couldn’t be deleted.";
  } finally {
    setBusy(false);
  }
});

$("#cover-photo-input").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file || busy || !isVaultAdmin()) return;
  try {
    const { ref } = await processPhotoFile(file);
    await saveCoverPhotoNow(ref);
  } catch {
    $("#settings-error").textContent = "That photo couldn’t be opened. Try a JPG or PNG copy.";
  }
});

$("#remove-cover-photo").addEventListener("click", async () => {
  await saveCoverPhotoNow(null);
});

$("#export-ics").addEventListener("click", exportAnniversaryIcs);
$("#export-backup").addEventListener("click", exportVaultBackup);
$("#import-backup-input").addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (file) importVaultBackup(file);
});

$("#sync-now-btn").addEventListener("click", async () => {
  await syncWithCloud(true);
  notify("Vault synced");
});

$("#upload-local-btn").addEventListener("click", uploadLocalMemoriesToCloud);

$("#add-passkey-btn").addEventListener("click", async () => {
  if (busy) return;
  setBusy(true);
  try {
    await registerPasskey(null);
    cloudPasskeyCount += 1;
    cloudHasPasskeys = true;
    refreshCloudSettingsUI();
    notify("Face ID / Passkey added to this device");
  } catch (err) {
    $("#settings-error").textContent = err?.message || "Passkey setup failed.";
  } finally {
    setBusy(false);
  }
});

$("#cloud-logout-btn").addEventListener("click", async () => {
  if (busy) return;
  setBusy(true);
  try {
    if (pendingHeartDelta > 0) await flushHeartTaps(false);
    stopBackgroundSync();
    clearSwPhotoCache();
    await apiFetch("/api/auth/logout", { method: "POST" });
    cloudUser = null;
    closeDialog(settings, true);
    showAuthGate();
  } finally {
    setBusy(false);
  }
});

$("#entrance-passkey-btn").addEventListener("click", async () => {
  $("#entrance-error").textContent = "";
  try {
    const res = await loginWithPasskey();
    await finishCloudSignIn(res.user);
  } catch (err) {
    $("#entrance-error").textContent = err?.message || "Could not sign in with Face ID / Passkey.";
  }
});

$("#clear-samples").addEventListener("click", async () => {
  if (busy || !isVaultAdmin() || !window.confirm("Remove all fictional sample memories? Your own memories will stay.")) return;
  setBusy(true);
  try {
    await persist((latest) => ({ ...latest, memories: latest.memories.filter((entry) => !entry.sample) }));
    closeDialog(settings);
    refreshHome();
    renderTimeline(activeYear);
    notify("Sample memories removed");
  } catch {
    $("#settings-error").textContent = "The sample memories couldn’t be removed.";
  } finally {
    setBusy(false);
  }
});

window.addEventListener("pageshow", (event) => {
  if (!cloudMode && event.persisted && state.lockEnabled !== false && !isWithinUnlockGrace()) lockJournal();
});

async function start() {
  registerServiceWorker();
  try {
    const params = new URLSearchParams(location.search);
    const openMem = params.get("openMemory");
    if (openMem) {
      pendingPushMemoryId = openMem;
      params.delete("openMemory");
      const cleanSearch = params.toString();
      history.replaceState({}, "", location.pathname + (cleanSearch ? `?${cleanSearch}` : "") + location.hash);
    }
  } catch {}
  try {
    database = await connectDatabase();
    await hydratePhotoCache();
    const saved = await idbGet("vault", "local-vault");
    if (saved) state = await migrateLegacyPhotos(saved);
  } catch {
    notify("Browser storage is unavailable. Saving is disabled.");
  }

  ensureDailyHearts();
  updateOnlineIndicator(false);
  refreshHome();
  renderTimeline(defaultTimelineYear());
  renderWeek();
  refreshActivityBadge();
  $("#unlock-app").disabled = false;

  // Auto-detect Cloudflare Worker cloud backend
  try {
    const res = await fetch("/api/auth/me", { credentials: "same-origin" });
    if (res.ok && (res.headers.get("Content-Type") || "").includes("application/json")) {
      const me = await res.json();
      if (me?.cloud) {
        cloudMode = true;
        cloudHasPasskeys = Boolean(me.hasPasskeys || me.passkeyCount);
        if (me.authenticated && me.user) {
          cloudUser = me.user;
          cloudPasskeyCount = me.passkeyCount ?? 0;
          await syncWithCloud(true);
          revealVault(false);
          return;
        }
        showAuthGate();
        return;
      }
    }
  } catch {
    // Running locally without Worker API — stay in local IndexedDB mode
  }

  if (isWithinUnlockGrace()) {
    revealVault(false);
  } else {
    setUnlockMode("passcode");
    showCurrentPage(false);
  }
}

// Prevent accidental page pinch-zoom & double-tap zoom on iPhone (keeps map pinch-zoom active)
(() => {
  const allowsPinch = (target) => Boolean(target?.closest?.("#leaflet-map, .gallery-frame"));
  for (const evt of ["gesturestart", "gesturechange", "gestureend"]) {
    document.addEventListener(evt, (event) => {
      if (!allowsPinch(event.target)) event.preventDefault();
    }, { passive: false });
  }
  document.addEventListener("touchmove", (event) => {
    if (event.touches.length > 1 && !allowsPinch(event.target)) {
      event.preventDefault();
    }
  }, { passive: false });
  let lastTouchEnd = 0;
  document.addEventListener("touchend", (event) => {
    if (event.target?.closest?.("input, textarea, select, #leaflet-map, .gallery-frame")) return;
    const now = Date.now();
    if (now - lastTouchEnd <= 280) event.preventDefault();
    lastTouchEnd = now;
  }, { passive: false });

  function spawnTapHeart(x, y) {
    if (!motion.matches) {
      const ring = element("span", "tap-heart-ring");
      ring.setAttribute("aria-hidden", "true");
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      homeSection.append(ring);
      const rmRing = () => ring.remove();
      ring.addEventListener("animationend", rmRing, { once: true });
      setTimeout(rmRing, 700);
    }

    const makeHeart = (size, ox, oy, dx, dy, delayMs) => {
      const node = element("span", "tap-heart");
      node.setAttribute("aria-hidden", "true");
      node.style.left = `${x + ox}px`;
      node.style.top = `${y + oy}px`;
      node.style.width = `${size}px`;
      node.style.height = `${size}px`;
      const r0 = Math.round((Math.random() - 0.5) * 24);
      const r1 = Math.round((Math.random() - 0.5) * 16);
      const r2 = r1 + (dx >= 0 ? 12 : -12);
      node.style.setProperty("--dx", `${dx}px`);
      node.style.setProperty("--dy", `${dy}px`);
      node.style.setProperty("--r0", `${r0}deg`);
      node.style.setProperty("--r1", `${r1}deg`);
      node.style.setProperty("--r2", `${r2}deg`);
      node.style.setProperty("--dur", `${1520 + Math.round(Math.random() * 280)}ms`);
      if (delayMs) node.style.animationDelay = `${delayMs}ms`;
      const gradId = `hg-${Math.random().toString(36).slice(2, 8)}`;
      node.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="${gradId}" x1="18%" y1="10%" x2="82%" y2="95%"><stop offset="0%" stop-color="#ffd9e6"/><stop offset="52%" stop-color="#f6b3c6"/><stop offset="100%" stop-color="#d87b9c"/></linearGradient></defs><path fill="url(#${gradId})" d="M20.8 4.6a5 5 0 0 0-7.1 0L12 6.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 20.5l8.8-8.8a5 5 0 0 0 0-7.1Z"/></svg>`;
      homeSection.append(node);
      const cleanup = () => node.remove();
      node.addEventListener("animationend", cleanup, { once: true });
      setTimeout(cleanup, 2100);
    };

    const mainSize = 38 + Math.round(Math.random() * 10);
    const drift = Math.round((Math.random() - 0.5) * 42);
    const fall = 42 + Math.round(Math.random() * 26);
    makeHeart(mainSize, 0, 0, drift, fall, 0);
    if (!motion.matches) {
      const side = drift >= 0 ? -1 : 1;
      makeHeart(21 + Math.round(Math.random() * 5), side * 14, -8, side * (22 + Math.round(Math.random() * 14)), fall + 16, 65);
      makeHeart(15 + Math.round(Math.random() * 4), -side * 12, 6, -side * (16 + Math.round(Math.random() * 12)), fall + 28, 125);
    }
  }

  // Subtle responsive parallax, tap love-heart & counter on the full-bleed Home background
  const homeSection = $("#home");
  if (homeSection) {
    if (!motion.matches) {
      homeSection.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const rect = homeSection.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (event.clientX - rect.left) / rect.width - 0.5;
        const ny = (event.clientY - rect.top) / rect.height - 0.5;
        homeSection.style.setProperty("--px", `${(-nx * 10).toFixed(1)}px`);
        homeSection.style.setProperty("--py", `${(-ny * 8).toFixed(1)}px`);
      }, { passive: true });
      homeSection.addEventListener("pointerleave", () => {
        homeSection.style.setProperty("--px", "0px");
        homeSection.style.setProperty("--py", "0px");
      });
    }
    let tapStart = null;
    homeSection.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button, a")) return;
      tapStart = { x: event.clientX, y: event.clientY, t: Date.now() };
    }, { passive: true });
    homeSection.addEventListener("pointerup", (event) => {
      if (!tapStart || event.target.closest("button, a")) return;
      const dist = Math.hypot(event.clientX - tapStart.x, event.clientY - tapStart.y);
      if (dist < 10 && Date.now() - tapStart.t < 350) {
        triggerHaptic();
        spawnTapHeart(event.clientX, event.clientY);
        recordHeartTap();
        pulseHeroCenter();
      }
      tapStart = null;
    }, { passive: true });
  }
})();

start();
