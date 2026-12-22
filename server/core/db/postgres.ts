// Database on PostgreSQL. It takes any connection with this small shape (a `pg` pool, or PGlite in tests),
// so this file needs no driver and the Cloudflare bundle never sees one.
import type { Database, SqlValue } from "./database.ts";
import { toPostgres } from "./postgresSql.ts";

export interface PgResult { rows: Record<string, unknown>[]; rowCount?: number | null; affectedRows?: number }
export type PgQuery = (sql: string, args: unknown[]) => Promise<PgResult>;
export interface PgConnection { query: PgQuery; transaction(work: (query: PgQuery) => Promise<void>): Promise<void> }

/** type ids 20 (bigint, COUNT) and 1700 (numeric, SUM of bigint) arrive as text; D1 gives numbers, so we do too */
export const PG_PARSERS: Record<number, (text: string) => number> = { 20: Number, 1700: Number };

function plain(value: unknown): unknown {
  if (typeof value === "bigint") return Number(value);
  if (ArrayBuffer.isView(value)) return new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
  return value;
}
const rowOf = (row: Record<string, unknown>) => Object.fromEntries(Object.entries(row).map(([k, v]) => [k, plain(v)]));
/** `pg` reports rowCount; PGlite reports affectedRows */
const changed = (r: PgResult): number => r.rowCount ?? r.affectedRows ?? 0;

function isMissingTable(error: unknown): boolean {
  const e = error as { code?: unknown; message?: unknown } | null;
  return e?.code === "42P01" || /relation .+ does not exist/i.test(String(e?.message));
}

export function postgresDatabase(connection: PgConnection): Database {
  const send = (query: PgQuery, sql: string, args: SqlValue[]) => query(toPostgres(sql), args);
  const ask = (sql: string, args: SqlValue[]) => send(connection.query, sql, args);
  return {
    first: async <T>(sql: string, ...args: SqlValue[]) => {
      const row = (await ask(sql, args)).rows[0];
      return (row ? rowOf(row) : null) as T | null;
    },
    all: async <T>(sql: string, ...args: SqlValue[]) => (await ask(sql, args)).rows.map(rowOf) as T[],
    run: async (sql, ...args) => changed(await ask(sql, args)),
    batch: async list => {
      if (!list.length) return;
      await connection.transaction(async query => { for (const s of list) await send(query, s.sql, s.args); });
    },
    isMissingTable,
  };
}
