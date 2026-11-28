-- Ever Since — Shared Home Tap Heart Counter (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS heart_taps (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO heart_taps (user_id, count, updated_at) VALUES
  ('sajid', 0, datetime('now')),
  ('flaka', 0, datetime('now'));
