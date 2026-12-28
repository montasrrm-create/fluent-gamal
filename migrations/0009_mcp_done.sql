-- 0009: MCP actions already done, so a repeated call answers with the first result instead of acting twice.
-- Rows are dropped after 24 hours. Standard SQL only (SQLite/D1 and Postgres).
CREATE TABLE IF NOT EXISTS mcp_done (
  key    TEXT PRIMARY KEY,      -- what was done, e.g. grant|email|months
  result TEXT,                  -- the first answer (JSON); NULL while it is running
  at     TEXT NOT NULL
);
