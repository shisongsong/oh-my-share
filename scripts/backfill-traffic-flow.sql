-- One-time backfill of traffic_flow / traffic_daily for days that predate
-- migration 0022.
--
-- The raw request log was never stored, so history has to be reconstructed from
-- the two counters that did exist:
--   client_mix  real / browser-partial / unknown  (non-crawler HTML requests)
--   bot_hits    known search + answer engines, incl. our own audit scripts
--
-- What this cannot recover: non-search crawlers and header-less fetchers whose
-- User-Agent did not match the bot pattern (curl, python-requests, custom
-- scrapers). Those were dropped before counting, so historical "invalid" is a
-- lower bound; new days count them exactly.
--
-- Run once, after the migration:
--   npx wrangler d1 execute oh-my-share-db --remote --file scripts/backfill-traffic-flow.sql

INSERT OR REPLACE INTO traffic_flow (day, kind, count)
SELECT day, 'real', SUM(count) FROM client_mix
 WHERE day < date('now') AND client = 'browser' GROUP BY day HAVING SUM(count) > 0;

INSERT OR REPLACE INTO traffic_flow (day, kind, count)
SELECT day, 'partial', SUM(count) FROM client_mix
 WHERE day < date('now') AND client = 'browser-partial' GROUP BY day HAVING SUM(count) > 0;

INSERT OR REPLACE INTO traffic_flow (day, kind, count)
SELECT day, 'scripted', SUM(count) FROM client_mix
 WHERE day < date('now') AND client = 'unknown' GROUP BY day HAVING SUM(count) > 0;

INSERT OR REPLACE INTO traffic_flow (day, kind, count)
SELECT day, 'crawler', SUM(count) FROM bot_hits
 WHERE day < date('now') AND bot != 'selfcheck' GROUP BY day HAVING SUM(count) > 0;

INSERT OR REPLACE INTO traffic_flow (day, kind, count)
SELECT day, 'selfcheck', SUM(count) FROM bot_hits
 WHERE day < date('now') AND bot = 'selfcheck' GROUP BY day HAVING SUM(count) > 0;

INSERT OR REPLACE INTO traffic_daily
  (day, total, real, partial, scripted, crawler, selfcheck, reads, created_at)
SELECT f.day,
       SUM(f.count),
       SUM(CASE WHEN f.kind = 'real' THEN f.count ELSE 0 END),
       SUM(CASE WHEN f.kind = 'partial' THEN f.count ELSE 0 END),
       SUM(CASE WHEN f.kind = 'scripted' THEN f.count ELSE 0 END),
       SUM(CASE WHEN f.kind = 'crawler' THEN f.count ELSE 0 END),
       SUM(CASE WHEN f.kind = 'selfcheck' THEN f.count ELSE 0 END),
       COALESCE((SELECT SUM(p.count) FROM page_renders p WHERE p.day = f.day), 0),
       strftime('%s', 'now')
  FROM traffic_flow f
 WHERE f.day < date('now')
 GROUP BY f.day;
