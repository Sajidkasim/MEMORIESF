-- Our Days — Web Push Subscriptions, Daily Heart History & Photo Captions (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_push_subscriptions_user ON push_subscriptions(user_id);

CREATE TABLE IF NOT EXISTS heart_history (
  day_key TEXT PRIMARY KEY,           -- UK date 'YYYY-MM-DD'
  sajid INTEGER NOT NULL DEFAULT 0,
  flaka INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);

ALTER TABLE memories ADD COLUMN captions_json TEXT NOT NULL DEFAULT '{}';
