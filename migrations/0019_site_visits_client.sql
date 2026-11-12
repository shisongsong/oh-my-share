-- Page-level data was unusable for content decisions: one crawler that fakes a
-- browser User-Agent walks the footer and touches every page, so "top pages"
-- mostly ranked that crawler's path. Store the client class with the path so
-- reports can answer "which pages did real browsers open".
CREATE TABLE site_visits_new (
  day TEXT NOT NULL,
  path TEXT NOT NULL,
  referer TEXT NOT NULL DEFAULT '',
  client TEXT NOT NULL DEFAULT 'unknown',
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, path, referer, client)
);

INSERT INTO site_visits_new (day, path, referer, client, count)
  SELECT day, path, referer, 'unknown', count FROM site_visits;

DROP TABLE site_visits;
ALTER TABLE site_visits_new RENAME TO site_visits;
CREATE INDEX IF NOT EXISTS idx_site_visits_day ON site_visits(day);
