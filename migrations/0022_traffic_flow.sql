-- Traffic quality: how much of the page-request volume is a person.
--
-- Until now the site recorded "views" (site_visits), "crawler hits"
-- (bot_hits, known search bots only) and "renders" (page_renders, JS beacon).
-- Requests that were neither a known crawler nor a browser-shaped client were
-- dropped, so the share of invalid traffic could not be computed at all: on
-- 2026-11-18 the tables showed 453 views and 613 crawler hits while an unknown
-- number of curl/python fetches went uncounted.
--
-- traffic_flow counts every 200 text/html GET request, classified once:
--   real      browser-shaped client (Sec-Fetch-Mode: navigate + Accept-Language)
--   partial   some browser headers but not both
--   scripted  no browser headers at all - headless scraper or API probe
--   crawler   User-Agent matches the crawler pattern (Googlebot, Bingbot, ...)
--   selfcheck our own SEO audit/validation scripts
CREATE TABLE IF NOT EXISTS traffic_flow (
  day TEXT NOT NULL,
  kind TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, kind)
);
CREATE INDEX IF NOT EXISTS idx_traffic_flow_day ON traffic_flow(day);

-- Daily snapshot written by the 09:00 cron, so a closed day keeps the numbers
-- it had even if the raw counters are ever pruned. `reads` is the JS beacon
-- (5s visible tab or a scroll) - the only signal a fetch cannot fake.
CREATE TABLE IF NOT EXISTS traffic_daily (
  day TEXT PRIMARY KEY,
  total INTEGER NOT NULL DEFAULT 0,
  real INTEGER NOT NULL DEFAULT 0,
  partial INTEGER NOT NULL DEFAULT 0,
  scripted INTEGER NOT NULL DEFAULT 0,
  crawler INTEGER NOT NULL DEFAULT 0,
  selfcheck INTEGER NOT NULL DEFAULT 0,
  reads INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
