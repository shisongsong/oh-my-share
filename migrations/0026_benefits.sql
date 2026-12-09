ALTER TABLE users ADD COLUMN benefit_until INTEGER NOT NULL DEFAULT 0;
UPDATE users
SET benefit_until = MAX(COALESCE(benefit_until, 0), CAST(strftime('%s','now') AS INTEGER) + 7776000)
WHERE benefit_until = 0;

CREATE TABLE IF NOT EXISTS benefit_grants (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  task TEXT NOT NULL,
  days INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (user_id, task)
);
