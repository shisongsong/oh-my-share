-- Reserved semantic slugs. A claimed slug stays reserved even if the page is
-- later deleted, so old links and search results cannot be re-pointed at
-- someone else's upload.
CREATE TABLE IF NOT EXISTS slug_registry (
  slug TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_id TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS slug_registry_owner_idx ON slug_registry(owner_id);
