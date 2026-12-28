import type { Database } from "../../core/db/database.ts";
import { withTable } from "../../core/db/selfCreating.ts";

const CREATE = [`CREATE TABLE IF NOT EXISTS mcp_done (key TEXT PRIMARY KEY, result TEXT, at TEXT NOT NULL)`];   // same as migrations/0009_mcp_done.sql
export interface Done { result: string | null; at: string }

export const repeatsRepository = (db: Database) => {
  const safe = <T>(work: () => Promise<T>) => withTable(db, CREATE, work);
  const remove = (key: string) => safe(() => db.run(`DELETE FROM mcp_done WHERE key = ?1`, key));
  return {
    remove,
    get: (key: string) => safe(() => db.first<Done>(`SELECT result, at FROM mcp_done WHERE key = ?1`, key)),
    /** false = somebody else holds this key: the database decides, so two calls at the same moment cannot both win */
    claim: (key: string, at: string) => safe(async () => await db.run(`INSERT INTO mcp_done (key, result, at) VALUES (?1, NULL, ?2) ON CONFLICT (key) DO NOTHING`, key, at) === 1),
    save: (key: string, result: string, at: string) => safe(() => db.run(
      `INSERT INTO mcp_done (key, result, at) VALUES (?1, ?2, ?3) ON CONFLICT (key) DO UPDATE SET result = excluded.result, at = excluded.at`, key, result, at)),
    removeStartingWith: (start: string) => safe(() => db.run(`DELETE FROM mcp_done WHERE substr(key, 1, CAST(?2 AS INTEGER)) = ?1`, start, start.length)),
    removeBefore: (at: string) => safe(() => db.run(`DELETE FROM mcp_done WHERE at < ?1`, at)),
  };
};
export type RepeatsRepository = ReturnType<typeof repeatsRepository>;
