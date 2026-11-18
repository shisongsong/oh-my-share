-- Moderation audit trail.
--
-- Before this, "下架" only flipped files.reported_at and "恢复" deleted the
-- reports row, so there was no record of who hid what, when, or why. When
-- Google Search Console raises a "deceptive pages" issue weeks later, that
-- history is the only way to answer "did we already act on this?".
CREATE TABLE IF NOT EXISTS moderation_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_id TEXT NOT NULL,
  action TEXT NOT NULL,          -- hide | auto_hide | restore
  actor TEXT NOT NULL,           -- admin email, 'system' (scanner), 'report' (reporter-triggered)
  reason TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_moderation_log_file ON moderation_log(file_id);
CREATE INDEX IF NOT EXISTS idx_moderation_log_created ON moderation_log(created_at);
CREATE INDEX IF NOT EXISTS idx_files_reported ON files(reported_at);
