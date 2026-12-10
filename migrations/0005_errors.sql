-- 0005: error log (browser + server failures). See functions/_lib/errlog.js; the code creates this table by itself on first use.
-- Read it over MCP: error_report (groups, most frequent first) and error_events (raw events).
CREATE TABLE IF NOT EXISTS errors (
  id     INTEGER PRIMARY KEY AUTOINCREMENT,
  at     TEXT NOT NULL,            -- ISO-8601 time of the (first) occurrence
  source TEXT NOT NULL,            -- 'client' | 'server'
  code   TEXT NOT NULL,            -- e.g. js_error, mic_ai_quota, check_timeout, server_ai_failed, page_not_found
  msg    TEXT,                     -- short message (never the learner's own text)
  stack  TEXT,
  page   TEXT,                     -- page path (admin key removed) or "METHOD /api/path"
  fp     TEXT NOT NULL,            -- fingerprint: same problem = same fp
  n      INTEGER NOT NULL DEFAULT 1, -- repeats folded into this row (same page view)
  uid    TEXT,                     -- only when the report carried a valid sign-in token
  dev    TEXT,                     -- random id of the device (counts affected devices, guests too)
  ua     TEXT,
  ver    TEXT                      -- site version (?v=) or 'server'
);
CREATE INDEX IF NOT EXISTS errors_at ON errors (at);
CREATE INDEX IF NOT EXISTS errors_fp ON errors (fp, at);
