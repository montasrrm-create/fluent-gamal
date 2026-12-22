-- 0004: permanent shared store for generated things (TTS audio, AI corrections). See server/modules/generated.
-- The code creates this table by itself on first use; this file is the record of the schema.
-- k = "<kind>/<version>/<sha256 of the input>", so every user gets the same entry for the same input.
CREATE TABLE IF NOT EXISTS store (
  k          TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,            -- 'tts' | 'check'
  body       BLOB NOT NULL,            -- mp3 bytes, or UTF-8 JSON
  created_at TEXT NOT NULL             -- ISO-8601
);
