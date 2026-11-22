-- URLs waiting to be pushed to IndexNow (Bing / Yandex / Naver / Seznam).
--
-- The daily 09:00 cron already submits the whole published set, so a page
-- published at 10:00 waits up to 23 hours before an engine hears about it.
-- Publishing now enqueues the single URL instead of calling out from the request
-- path: no extra latency for the user, retries for free, and the hourly sweep
-- drains whatever is pending.
CREATE TABLE IF NOT EXISTS indexnow_queue (
  url TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_indexnow_queue_created ON indexnow_queue(created_at);
