-- Page views only tell us "a request arrived". They do not tell us whether a
-- real browser made it: scrapers frequently send a full Chrome User-Agent and
-- are only distinguishable by the headers a browser always adds.
CREATE TABLE IF NOT EXISTS client_mix (
  day TEXT NOT NULL,
  client TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, client)
);
CREATE INDEX IF NOT EXISTS idx_client_mix_day ON client_mix(day);
