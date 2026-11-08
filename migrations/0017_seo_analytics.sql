-- SEO/traffic analytics were created out-of-band before this migration, so a
-- fresh database had no site_visits table and traffic tracking failed silently
-- (recordPageView swallows errors). Declare them here so migrate-from-zero works.

CREATE TABLE IF NOT EXISTS site_visits (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  referer TEXT NOT NULL DEFAULT '',
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, path, referer)
);
CREATE INDEX IF NOT EXISTS idx_site_visits_day ON site_visits(day);

-- Search/answer-engine crawler hits, so crawl coverage is observable without
-- the Search Console API.
CREATE TABLE IF NOT EXISTS bot_hits (
  day TEXT NOT NULL,
  bot TEXT NOT NULL,
  path TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, bot, path)
);
CREATE INDEX IF NOT EXISTS idx_bot_hits_day ON bot_hits(day);

-- Daily snapshot written by the cron monitor. The cron used db.exec() and had
-- never created this table since it was deployed, so it was missing in prod.
CREATE TABLE IF NOT EXISTS daily_stats (
  date TEXT PRIMARY KEY,
  total_shares INTEGER,
  shares_today INTEGER,
  total_users INTEGER,
  new_users_today INTEGER,
  created_at INTEGER
);

-- One row per day with the numbers the SEO decisions are based on.
CREATE TABLE IF NOT EXISTS seo_daily (
  day TEXT PRIMARY KEY,
  views INTEGER NOT NULL DEFAULT 0,
  direct_views INTEGER NOT NULL DEFAULT 0,
  search_views INTEGER NOT NULL DEFAULT 0,
  social_views INTEGER NOT NULL DEFAULT 0,
  ai_views INTEGER NOT NULL DEFAULT 0,
  other_views INTEGER NOT NULL DEFAULT 0,
  top_paths TEXT,
  top_referers TEXT,
  shares INTEGER NOT NULL DEFAULT 0,
  new_users INTEGER NOT NULL DEFAULT 0,
  mcp_calls INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
