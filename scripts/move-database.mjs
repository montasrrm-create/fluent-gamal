// Copies the data of a Cloudflare D1 export into PostgreSQL, all or nothing.
//   npx wrangler d1 export fluent-prod --remote --output=fluent-prod.sql      (you run this; it needs your Cloudflare login)
//   DATABASE_URL=postgres://… node scripts/move-database.mjs fluent-prod.sql [--replace]
// The source may be that .sql file or a SQLite file. --replace empties the target tables first; without it, a target that
// already has rows is refused. The source is only read.
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { openDatabase } from "../server/container.ts";

const TABLES = ["users", "progress", "push_devices", "push_stats", "content", "admin_keys", "subscriptions", "store", "errors", "tracks", "articles", "labs", "mcp_done"];
const INTERNAL = /^(sqlite_|_cf_|d1_)/;                        // SQLite's and Cloudflare's own tables hold nothing of ours

function readSource(path) {
  const bytes = readFileSync(path);
  if (bytes.subarray(0, 15).toString() === "SQLite format 3") return new DatabaseSync(path, { readOnly: true });
  const db = new DatabaseSync(":memory:");
  db.exec(bytes.toString("utf8"));
  return db;
}
const tablesOf = db => db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all().map(t => t.name).filter(n => !INTERNAL.test(n));
const rowsIn = async (db, table) => (await db.first(`SELECT COUNT(*) AS c FROM ${table}`)).c;

/** the INSERTs of one table; a column PostgreSQL does not have stops the move instead of being dropped silently */
async function inserts(source, target, table) {
  const rows = source.prepare(`SELECT * FROM "${table}"`).all();
  if (!rows.length) return [];
  const known = new Set((await target.all("SELECT column_name AS c FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = ?1", table)).map(r => r.c));
  const columns = Object.keys(rows[0]);
  const unknown = columns.filter(c => !known.has(c));
  if (unknown.length) throw new Error(`table ${table}: PostgreSQL has no column ${unknown.join(", ")} (add it to migrations/ first)`);
  const sql = `INSERT INTO ${table} (${columns.join(", ")}) VALUES (${columns.map((_, i) => `?${i + 1}`).join(", ")})`;
  return rows.map(row => ({ sql, args: columns.map(c => row[c]) }));
}
async function move(source, target, replace) {
  const found = tablesOf(source), strangers = found.filter(t => !TABLES.includes(t));
  if (strangers.length) throw new Error(`the export has tables this script does not know: ${strangers.join(", ")}`);
  const tables = TABLES.filter(t => found.includes(t));
  if (!tables.length) throw new Error("no tables in the source: is this a D1 export?");
  if (!replace) {
    const busy = [];
    for (const t of tables) if (await rowsIn(target, t)) busy.push(t);
    if (busy.length) throw new Error(`PostgreSQL already has rows in ${busy.join(", ")}: nothing was changed. Use --replace to overwrite them`);
  }
  const work = replace ? tables.map(t => ({ sql: `DELETE FROM ${t}`, args: [] })) : [];
  const counts = {};
  for (const t of tables) {
    const list = await inserts(source, target, t);
    counts[t] = list.length;
    work.push(...list);
  }
  // errors.id was copied as it was: the next new error must get a number after the last one
  if (tables.includes("errors")) work.push({ sql: "SELECT setval(pg_get_serial_sequence('errors', 'id'), COALESCE(MAX(id), 0) + 1, false) FROM errors", args: [] });
  await target.batch(work);
  return counts;
}

async function main(args) {
  const replace = args.includes("--replace"), path = args.find(a => !a.startsWith("--"));
  if (!path || !process.env.DATABASE_URL) throw new Error("usage: DATABASE_URL=postgres://… node scripts/move-database.mjs <export.sql | file.sqlite> [--replace]");
  const folder = fileURLToPath(new URL("../migrations/", import.meta.url));
  const schema = readdirSync(folder).filter(f => f.endsWith(".sql")).sort().map(f => readFileSync(folder + f, "utf8"));
  const source = readSource(path), target = await openDatabase(process.env.DATABASE_URL, schema, 1);
  try {
    const counts = await move(source, target.db, replace);
    for (const [table, n] of Object.entries(counts)) {
      const now = await rowsIn(target.db, table);
      console.log(`${table}: ${n} rows copied, ${now} in PostgreSQL`);
      if (now !== n) process.exitCode = 1;
    }
  } finally { await target.close(); source.close(); }
}
await main(process.argv.slice(2)).catch(e => { console.error(e.message); process.exitCode = 1; });
