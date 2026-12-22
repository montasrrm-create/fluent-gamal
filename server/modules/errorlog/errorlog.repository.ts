import type { Database, SqlStatement, SqlValue } from "../../core/db/database.ts";
import { withTable } from "../../core/db/selfCreating.ts";
import type { ErrorEvent } from "./event.ts";

const CREATE = [   // same as migrations/0005_errors.sql
  `CREATE TABLE IF NOT EXISTS errors (
    id     INTEGER PRIMARY KEY AUTOINCREMENT,
    at     TEXT NOT NULL,
    source TEXT NOT NULL,
    code   TEXT NOT NULL,
    msg    TEXT,
    stack  TEXT,
    page   TEXT,
    fp     TEXT NOT NULL,
    n      INTEGER NOT NULL DEFAULT 1,
    uid    TEXT,
    dev    TEXT,
    ua     TEXT,
    ver    TEXT
  )`,
  `CREATE INDEX IF NOT EXISTS errors_at ON errors (at)`,
  `CREATE INDEX IF NOT EXISTS errors_fp ON errors (fp, at)`,
];
export interface StoredEvent extends ErrorEvent { fp: string; uid: string | null }
export interface Filter { since: string; source?: string | null; code?: string | null; fp?: string | null; uid?: string | null }

/** WHERE for the filters that are set; `code` accepts % wildcards */
function where(f: Filter): { sql: string; args: SqlValue[] } {
  const sql = ["at >= ?1"], args: SqlValue[] = [f.since];
  const add = (condition: string, value: string | null | undefined) => { if (value) { args.push(value); sql.push(`${condition} ?${args.length}`); } };
  add("source =", f.source); add("code LIKE", f.code); add("fp =", f.fp); add("uid =", f.uid);
  return { sql: sql.join(" AND "), args };
}
const insert = (e: StoredEvent): SqlStatement => ({
  sql: `INSERT INTO errors (at, source, code, msg, stack, page, fp, n, uid, dev, ua, ver) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)`,
  args: [e.at, e.source, e.code, e.msg, e.stack, e.page, e.fp, e.n, e.uid, e.dev, e.ua, e.ver] });

export const errorlogRepository = (db: Database) => ({
  countSince: async (since: string) =>
    (await withTable(db, CREATE, () => db.first<{ c: number }>(`SELECT COUNT(*) AS c FROM errors WHERE at >= ?1`, since)))?.c ?? 0,
  /** saves the events and, when asked, drops the ones older than `pruneBefore` */
  save: (events: StoredEvent[], pruneBefore: string | null) => db.batch([...events.map(insert),
    ...(pruneBefore ? [{ sql: `DELETE FROM errors WHERE at < ?1`, args: [pruneBefore] }] : [])]),
  /** rewrites addresses kept from before secrets were hidden */
  async rewritePages(like: string, clean: (page: string) => string): Promise<void> {
    const old = await withTable(db, CREATE, () => db.all<{ page: string }>(`SELECT DISTINCT page FROM errors WHERE page LIKE ?1`, like));
    for (const { page } of old) if (clean(page) !== page) await db.run(`UPDATE errors SET page = ?2 WHERE page = ?1`, page, clean(page));
  },
  report: (f: Filter, limit: number) => withTable(db, CREATE, async () => {
    const w = where(f);
    const totals = await db.first(`SELECT COALESCE(SUM(n),0) AS events, COUNT(DISTINCT fp) AS groups,
      COUNT(DISTINCT uid) AS users, COUNT(DISTINCT dev) AS devices FROM errors WHERE ${w.sql}`, ...w.args);
    // source and code are part of the fingerprint: MAX() only satisfies databases that refuse a bare column here
    const groups = await db.all(`SELECT fp, MAX(source) AS source, MAX(code) AS code, MAX(msg) AS msg, MAX(page) AS page,
      SUM(n) AS events, COUNT(DISTINCT uid) AS users, COUNT(DISTINCT COALESCE(dev, uid)) AS devices,
      MIN(at) AS first_seen, MAX(at) AS last_seen, MAX(ver) AS last_version
      FROM errors WHERE ${w.sql} GROUP BY fp ORDER BY devices DESC, events DESC LIMIT ${limit}`, ...w.args);
    const by_day = await db.all(`SELECT substr(at,1,10) AS day, SUM(n) AS events, COUNT(DISTINCT COALESCE(dev, uid)) AS devices
      FROM errors WHERE ${w.sql} GROUP BY day ORDER BY day`, ...w.args);
    return { totals, by_day, groups };
  }),
  events: (f: Filter, limit: number) => withTable(db, CREATE, () => {
    const w = where(f);
    return db.all(`SELECT id, at, source, code, msg, stack, page, n, uid, dev, ua, ver FROM errors WHERE ${w.sql} ORDER BY at DESC LIMIT ${limit}`, ...w.args);
  }),
});
export type ErrorlogRepository = ReturnType<typeof errorlogRepository>;
