-- 0003: AI-authored content (lessons + grammar units) uploaded through the MCP server (/mcp).
-- Built-in content in data/*.js stays the free plan; rows here are 'pro' unless set otherwise.
-- Standard SQL only (SQLite/D1 and Postgres). `data` is the exact JSON object the client engine runs.
CREATE TABLE IF NOT EXISTS content (
  id          TEXT PRIMARY KEY,                 -- lesson: <track>-p.. (hp-p01) | grammar: g-p-..
  kind        TEXT NOT NULL,                    -- 'lesson' | 'grammar'
  track       TEXT NOT NULL,                    -- track id (hp, st, br, ps, ai, cm)
  title       TEXT NOT NULL,                    -- Arabic title (lesson.ar / unit.ar)
  level       TEXT,                             -- A2 / B1 / B1+ / B2
  minutes     INTEGER,
  tier        TEXT NOT NULL DEFAULT 'pro',      -- 'free' | 'pro'
  status      TEXT NOT NULL DEFAULT 'draft',    -- 'draft' | 'published'
  sort        INTEGER NOT NULL DEFAULT 0,       -- order inside its track (after the built-ins)
  data        TEXT NOT NULL,                    -- JSON
  created_at  TEXT NOT NULL,                    -- ISO-8601
  updated_at  TEXT NOT NULL,
  CHECK (kind IN ('lesson', 'grammar')),
  CHECK (tier IN ('free', 'pro')),
  CHECK (status IN ('draft', 'published'))
);
CREATE INDEX IF NOT EXISTS content_status ON content (status, kind, track, sort);

-- Keys for the MCP server / draft preview. Only the hex SHA-256 of a key is stored, never the key itself.
-- Create one with: node scripts/new-admin-key.mjs
CREATE TABLE IF NOT EXISTS admin_keys (
  key_hash     TEXT PRIMARY KEY,
  label        TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  last_used_at TEXT
);

-- Pro subscriptions, granted manually by the owner from the MCP server (sold over WhatsApp, no online payment yet).
-- A user is Pro while a non-revoked row for their uid OR their verified email has ends_at > now.
-- Granting works before the person signs up (user_id NULL); the row is linked to the uid on their first signed-in request.
-- Extensions stack: a new period starts at max(now, latest active ends_at).
CREATE TABLE IF NOT EXISTS subscriptions (
  id          TEXT PRIMARY KEY,                -- random UUID
  email       TEXT NOT NULL,                   -- lower-case
  user_id     TEXT,                            -- Firebase uid once known
  plan        TEXT NOT NULL DEFAULT 'pro',
  months      INTEGER NOT NULL,
  starts_at   TEXT NOT NULL,                   -- ISO-8601 UTC
  ends_at     TEXT NOT NULL,
  note        TEXT,                            -- owner's note (not shown to the user)
  created_at  TEXT NOT NULL,
  revoked_at  TEXT                             -- set by revoke_pro; revoked rows never count as active
);
CREATE INDEX IF NOT EXISTS subscriptions_email ON subscriptions (email);
CREATE INDEX IF NOT EXISTS subscriptions_user ON subscriptions (user_id);
