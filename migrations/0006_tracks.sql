-- 0006: tracks created by the owner through the MCP server (create_track).
-- The built-in tracks (hp, st, br, ps, ai, cm, mk, sl) stay in data/tracks.js; rows here are ADDITIONAL tracks.
-- A track id is lowercase letters/digits, no dash: lesson ids start with "<track>-p" and content.track = that prefix.
-- Standard SQL only (SQLite/D1 and Postgres).
CREATE TABLE IF NOT EXISTS tracks (
  id          TEXT PRIMARY KEY,                 -- e.g. cc (Call Center English)
  name        TEXT NOT NULL,                    -- shown to learners
  descr       TEXT NOT NULL DEFAULT '',         -- one line shown under the name
  icon        TEXT,                             -- icon name from the app's icon set (optional, fallback = book)
  color       TEXT,                             -- #RRGGBB (optional)
  sort        INTEGER NOT NULL DEFAULT 0,       -- after the built-in tracks
  metadata    TEXT,                             -- optional JSON object
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
