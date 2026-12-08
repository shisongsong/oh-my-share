CREATE TABLE IF NOT EXISTS badge_clicks (
  day TEXT NOT NULL,
  placement TEXT NOT NULL,
  user_activated INTEGER NOT NULL DEFAULT 0,
  count INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (day, placement, user_activated)
);
CREATE INDEX IF NOT EXISTS idx_badge_clicks_day ON badge_clicks(day);
