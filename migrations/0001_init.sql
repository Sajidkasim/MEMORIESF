-- Memories SF — Private Two-Account Vault Schema (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,              -- 'sajid' | 'flaka'
  display_name TEXT NOT NULL,       -- 'Sajid' | 'Flaka'
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS invite_tokens (
  token_hash TEXT PRIMARY KEY,      -- SHA-256 hex of secret one-time token
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_by TEXT,
  expires_at TEXT NOT NULL,
  claimed_at TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS webauthn_challenges (
  id TEXT PRIMARY KEY,
  challenge TEXT NOT NULL,          -- base64url challenge
  user_id TEXT,                     -- nullable for discoverable passkey sign-in
  kind TEXT NOT NULL,               -- 'register' | 'authenticate'
  invite_hash TEXT,                 -- optional linked one-time invite token hash
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS passkeys (
  credential_id TEXT PRIMARY KEY,   -- base64url credential ID
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  public_key_jwk TEXT NOT NULL,     -- JSON stringified P-256 EC JWK
  counter INTEGER NOT NULL DEFAULT 0,
  device_label TEXT,
  created_at TEXT NOT NULL,
  last_used_at TEXT
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,      -- SHA-256 hex of opaque session cookie
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL,
  last_seen_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS auth_attempts (
  ip TEXT PRIMARY KEY,
  failures INTEGER NOT NULL DEFAULT 0,
  window_start TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS vault_settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  anniversary TEXT NOT NULL,        -- 'YYYY-MM-DD'
  cover_photo_id TEXT,              -- references photos(id) or asset path
  lock_enabled INTEGER NOT NULL DEFAULT 1,
  personalised INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS memories (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  story TEXT NOT NULL DEFAULT '',
  date_mode TEXT NOT NULL,          -- 'day' | 'month' | 'season' | 'year'
  date_value TEXT,                  -- 'YYYY-MM-DD' when mode = 'day'
  date_year INTEGER NOT NULL,
  date_month INTEGER,               -- 1..12
  date_season TEXT,                 -- 'Spring' | 'Summer' | 'Autumn' | 'Winter'
  author TEXT NOT NULL,             -- 'Sajid' | 'Flaka' | 'Sajid & Flaka'
  place_name TEXT,
  place_lat REAL,
  place_lng REAL,
  milestone INTEGER NOT NULL DEFAULT 0,
  partner_note_author TEXT,
  partner_note_text TEXT,
  photos_json TEXT NOT NULL DEFAULT '[]', -- ordered array of photo refs (e.g. 'cloud:<id>')
  deleted_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS photos (
  id TEXT PRIMARY KEY,
  r2_full_key TEXT NOT NULL,        -- 'full/<id>.jpg'
  r2_thumb_key TEXT NOT NULL,       -- 'thumb/<id>.jpg'
  sha256 TEXT,
  uploaded_by TEXT NOT NULL REFERENCES users(id),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_memories_updated ON memories(updated_at);
CREATE INDEX IF NOT EXISTS idx_memories_year ON memories(date_year);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_photos_sha256 ON photos(sha256);

-- Seed strictly two member accounts (Sajid & Flaka) and initial vault settings
INSERT OR IGNORE INTO users (id, display_name, created_at) VALUES
  ('sajid', 'Sajid', datetime('now')),
  ('flaka', 'Flaka', datetime('now'));

INSERT OR IGNORE INTO vault_settings (id, anniversary, cover_photo_id, lock_enabled, personalised, updated_at) VALUES
  (1, '2013-12-06', NULL, 1, 0, datetime('now'));
