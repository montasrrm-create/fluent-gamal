// The two databases the contract runs on: SQLite (node:sqlite standing in for Cloudflare D1, through the real D1 adapter)
// and PostgreSQL (PGlite: the real engine, in process, through the real PostgreSQL adapter).
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { d1Database } from "../../server/core/db/d1.ts";
import { migrationStatements } from "../../server/core/db/migrate.ts";
import { PG_PARSERS, postgresDatabase } from "../../server/core/db/postgres.ts";

const MIGRATIONS = fileURLToPath(new URL("../../migrations/", import.meta.url));
export const schemaFiles = () => readdirSync(MIGRATIONS).filter(f => f.endsWith(".sql")).sort().map(f => readFileSync(MIGRATIONS + f, "utf8"));

/** what Cloudflare D1 looks like, over SQLite; batch is a transaction, as D1's is */
export function sqliteAsD1(db) {
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a),
    first: async () => { const r = db.prepare(sql).get(...args); return r ? { ...r } : null; },
    all: async () => ({ results: db.prepare(sql).all(...args).map(r => ({ ...r })) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  });
  return {
    prepare: s => stmt(s),
    async batch(list) {
      db.exec("BEGIN");
      try { for (const s of list) await s.run(); db.exec("COMMIT"); } catch (e) { db.exec("ROLLBACK"); throw e; }
    },
  };
}
export const pgliteConnection = pg => ({
  query: (sql, args) => pg.query(sql, args),
  transaction: work => pg.transaction(async tx => { await work((sql, args) => tx.query(sql, args)); }),
});

/** each open() is an empty database; schema:false leaves every table out */
export const ENGINES = {
  sqlite: async ({ schema = true } = {}) => {
    const raw = new DatabaseSync(":memory:");
    if (schema) for (const sql of schemaFiles()) raw.exec(sql);
    return { db: d1Database(sqliteAsD1(raw)), close: async () => raw.close() };
  },
  postgres: async ({ schema = true } = {}) => {
    const pg = new PGlite({ parsers: PG_PARSERS });
    const db = postgresDatabase(pgliteConnection(pg));
    if (schema) await db.batch(migrationStatements(schemaFiles()));
    return { db, close: () => pg.close() };
  },
};
