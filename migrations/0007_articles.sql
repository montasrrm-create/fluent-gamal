-- 0007: reading articles («قراءة») uploaded through the MCP server (upsert_article). The same columns as `content`.
-- A table of its own because `content` has CHECK (kind IN ('lesson', 'grammar')), and changing a CHECK means copying a live table.
-- Created on first use by server/modules/content/content.repository.ts, so nobody has to run this by hand.
-- Standard SQL only (SQLite/D1 and Postgres).
CREATE TABLE IF NOT EXISTS articles (
  id          TEXT PRIMARY KEY,                 -- <track>-a.. (hp-a01)
  kind        TEXT NOT NULL,                    -- 'article'
  track       TEXT NOT NULL,
  title       TEXT NOT NULL,                    -- Arabic title (article.ar)
  level       TEXT,
  minutes     INTEGER,
  tier        TEXT NOT NULL DEFAULT 'pro',
  status      TEXT NOT NULL DEFAULT 'draft',
  sort        INTEGER NOT NULL DEFAULT 0,
  data        TEXT NOT NULL,                    -- JSON: text + the meaning of every word
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL,
  CHECK (kind = 'article'),
  CHECK (tier IN ('free', 'pro')),
  CHECK (status IN ('draft', 'published'))
);
