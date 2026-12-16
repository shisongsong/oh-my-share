CREATE TABLE IF NOT EXISTS tool_events (
  day TEXT NOT NULL,
  tool TEXT NOT NULL,
  event TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, tool, event)
);

CREATE INDEX IF NOT EXISTS idx_tool_events_day ON tool_events(day);
