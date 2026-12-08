-- 0001: accounts + synced progress (v1).
-- Standard SQL only (works on SQLite/D1 and Postgres) so moving to Postgres later is a dump + small edits.
-- v1 keeps the whole progress object as one JSON text per user = 1 write per sync (cheap on the free tier).
-- Normalised tables for analytics (srs_cards, grammar_mastery, answers...) come in a later migration when needed.
CREATE TABLE IF NOT EXISTS users (
  id          TEXT PRIMARY KEY,          -- Firebase uid
  email       TEXT,
  name        TEXT,
  plan        TEXT NOT NULL DEFAULT 'free',  -- only the server (payment webhook) changes this
  created_at  TEXT NOT NULL,             -- ISO-8601
  last_seen   TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS progress (
  user_id     TEXT PRIMARY KEY,          -- = users.id
  data        TEXT NOT NULL,             -- JSON of the client state object S
  updated_at  TEXT NOT NULL
);
