-- Daily Faith Ayah, Surah, Dua, Hadith & Prayer Times cache
CREATE TABLE IF NOT EXISTS faith_daily_cache (
  cache_key TEXT PRIMARY KEY,
  day_key TEXT NOT NULL,
  surah INTEGER NOT NULL,
  ayah INTEGER NOT NULL,
  payload_json TEXT NOT NULL,
  fetched_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_faith_daily_day ON faith_daily_cache(day_key);

-- Private per-user Saved Ayahs, Duas & Hadiths (kept strictly separate for Sajid & Flaka)
CREATE TABLE IF NOT EXISTS faith_saved (
  user_id TEXT NOT NULL,
  item_key TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT,
  arabic TEXT,
  transliteration TEXT,
  translation TEXT,
  audio_url TEXT,
  meta_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  PRIMARY KEY (user_id, item_key)
);

CREATE INDEX IF NOT EXISTS idx_faith_saved_user ON faith_saved(user_id, created_at DESC);
