-- 0002: daily reminders (web push via Firebase Cloud Messaging).
-- One row per device/browser (FCM token). Works for guests too (user_id NULL).
CREATE TABLE IF NOT EXISTS push_devices (
  token           TEXT PRIMARY KEY,
  user_id         TEXT,                        -- Firebase uid when signed in
  tz              TEXT NOT NULL,               -- IANA zone, e.g. Africa/Cairo
  remind_min      INTEGER NOT NULL DEFAULT 1200, -- local minute of day (20:00)
  auto_time       INTEGER NOT NULL DEFAULT 1,  -- 1 = follow the learner's own practice time
  enabled         INTEGER NOT NULL DEFAULT 1,
  streak          INTEGER NOT NULL DEFAULT 0,  -- streak count as of last_active_day
  last_active_day TEXT,                        -- local YYYY-MM-DD of last practice
  last_sent_day   TEXT,
  sent_today      INTEGER NOT NULL DEFAULT 0,
  last_sent_at    TEXT,                        -- ISO, for the 2-hour reward window
  last_template   TEXT,
  recent          TEXT NOT NULL DEFAULT '',    -- last few template ids, comma separated (recency penalty)
  created_at      TEXT NOT NULL,
  updated_at      TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS push_devices_enabled ON push_devices (enabled);
-- Bandit stats: which reminder text actually brings people back (practice within 2h of the push).
CREATE TABLE IF NOT EXISTS push_stats (
  template TEXT PRIMARY KEY,
  sent     INTEGER NOT NULL DEFAULT 0,
  wins     INTEGER NOT NULL DEFAULT 0
);
