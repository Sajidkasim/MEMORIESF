-- Ever Since — Weekly Routine & Reusable Templates (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS schedule_blocks (
  id TEXT PRIMARY KEY,
  week_start TEXT NOT NULL,           -- Monday ISO date 'YYYY-MM-DD'
  day_of_week INTEGER NOT NULL,       -- 0 (Mon) .. 6 (Sun)
  start_min INTEGER NOT NULL,         -- Minutes from 00:00 (0..1435)
  end_min INTEGER NOT NULL,           -- Minutes from 00:00 (5..1440, > start_min)
  owner TEXT NOT NULL,                -- 'sajid' | 'flaka' | 'both'
  title TEXT NOT NULL,                -- Event or shift title
  is_private INTEGER NOT NULL DEFAULT 0, -- 1 = show as 'Busy' to the other partner
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE TABLE IF NOT EXISTS schedule_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  owner TEXT NOT NULL,                -- 'sajid' | 'flaka' | 'both'
  blocks_json TEXT NOT NULL DEFAULT '[]',
  updated_by TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_schedule_blocks_week ON schedule_blocks(week_start, deleted_at);
CREATE INDEX IF NOT EXISTS idx_schedule_blocks_updated ON schedule_blocks(updated_at);
CREATE INDEX IF NOT EXISTS idx_schedule_templates_updated ON schedule_templates(updated_at);
