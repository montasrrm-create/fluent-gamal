// A DATABASE_URL → an open database. A new engine = one adapter file and one line here.
import type { Database } from "./database.ts";
import { migrationStatements } from "./migrate.ts";
import { postgresDatabase, type PgConnection } from "./postgres.ts";

export interface DatabaseHandle { db: Database; ping(): Promise<void>; close(): Promise<void> }
type PoolModule = { pgConnection(url: string, max?: number): PgConnection & { close(): Promise<void> } };

/** several processes may start together: only one at a time creates the tables */
const SCHEMA_LOCK = { sql: "SELECT pg_advisory_xact_lock(7260104)", args: [] };

export async function openDatabase(url: string, schemaFiles: string[], poolSize?: number): Promise<DatabaseHandle> {
  if (!/^postgres(ql)?:\/\//i.test(url)) throw new Error("DATABASE_URL must start with postgres:// or postgresql://");
  // a computed path: the Cloudflare bundler must not follow it into the `pg` driver
  const file = new URL(["postgres", "pool", "ts"].join("."), import.meta.url).href;
  const { pgConnection } = await import(file) as PoolModule;
  const connection = pgConnection(url, poolSize);
  const db = postgresDatabase(connection);
  if (schemaFiles.length) await db.batch([SCHEMA_LOCK, ...migrationStatements(schemaFiles)]);
  return { db, ping: async () => { await db.first("SELECT 1 AS ok"); }, close: () => connection.close() };
}
