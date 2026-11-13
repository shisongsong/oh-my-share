-- Header sniffing cannot tell a human from a headless browser: both send
-- Sec-Fetch-* and Accept-Language. This table only counts pages where the
-- client ran JS, kept the tab visible for 5 seconds, or scrolled — behaviour
-- that a page fetcher does not produce.
CREATE TABLE IF NOT EXISTS page_renders (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, path)
);
CREATE INDEX IF NOT EXISTS idx_page_renders_day ON page_renders(day);
