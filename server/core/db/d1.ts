// Database on Cloudflare D1 (SQLite).
import type { D1Like } from "../env.ts";
import type { Database, SqlStatement, SqlValue } from "./database.ts";

export function d1Database(d1: D1Like): Database {
  const prepare = (sql: string, args: SqlValue[]) => args.length ? d1.prepare(sql).bind(...args) : d1.prepare(sql);
  return {
    first: async <T>(sql: string, ...args: SqlValue[]) => (await prepare(sql, args).first() ?? null) as T | null,
    all: async <T>(sql: string, ...args: SqlValue[]) => ((await prepare(sql, args).all()).results ?? []) as T[],
    run: async (sql, ...args) => (await prepare(sql, args).run()).meta?.changes ?? 0,
    batch: async (list: SqlStatement[]) => { await d1.batch(list.map(s => prepare(s.sql, s.args))); },
    isMissingTable: error => /no such table/i.test(String((error as Error | null)?.message)),
  };
}
