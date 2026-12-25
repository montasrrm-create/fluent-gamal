-- Labs («تطبيق عملي»): the same columns as `content` and `articles`, in a table of their own because the CHECK on `kind` of a live
-- table cannot be changed in place. The server creates it by itself on first use (content.repository.ts); this file is the record.
CREATE TABLE IF NOT EXISTS labs (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, track TEXT NOT NULL, title TEXT NOT NULL, level TEXT, minutes INTEGER,
  tier TEXT NOT NULL DEFAULT 'pro', status TEXT NOT NULL DEFAULT 'draft', sort INTEGER NOT NULL DEFAULT 0,
  data TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  CHECK (kind = 'lab'), CHECK (tier IN ('free', 'pro')), CHECK (status IN ('draft', 'published'))
);
