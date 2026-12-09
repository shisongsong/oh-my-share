CREATE TABLE IF NOT EXISTS moderation_pending (
  file_id TEXT PRIMARY KEY,
  reason TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'scanner',
  score INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_moderation_pending_created ON moderation_pending(created_at);
