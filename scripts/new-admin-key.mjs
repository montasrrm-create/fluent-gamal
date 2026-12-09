// Prints a new admin key for the MCP server (/mcp) and the SQL to register it.
// Only the SHA-256 of the key goes into the database. This script does NOT touch any database:
// run the printed SQL yourself (Cloudflare dashboard → D1 → fluent-dev / fluent-prod → Console).
//   node scripts/new-admin-key.mjs "label, e.g. owner laptop"
import { randomBytes, createHash } from "node:crypto";

const label = (process.argv[2] || "admin").replace(/'/g, "''");
const key = randomBytes(32).toString("base64url");
const hash = createHash("sha256").update(key).digest("hex");

console.log(`Admin key (keep it secret, shown once):\n  ${key}\n`);
console.log(`MCP URL:\n  https://<host>/mcp/${key}\n  (or https://<host>/mcp with header  Authorization: Bearer ${key})\n`);
console.log(`SQL:\n  INSERT INTO admin_keys (key_hash, label, created_at) VALUES ('${hash}', '${label}', '${new Date().toISOString()}');\n`);
console.log(`Revoke later:\n  DELETE FROM admin_keys WHERE key_hash = '${hash}';`);
