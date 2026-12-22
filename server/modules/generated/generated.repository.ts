import type { Database } from "../../core/db/database.ts";
import { nowIso } from "../../core/time.ts";
import { withTable } from "../../core/db/selfCreating.ts";

const CREATE = [`CREATE TABLE IF NOT EXISTS store (
  k          TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,
  body       BLOB NOT NULL,
  created_at TEXT NOT NULL
)`];   // same as migrations/0004_store.sql

const PER_QUERY = 90;                    // D1 takes at most 100 values in one query

/** D1 has returned BLOBs both as number[] and as ArrayBuffer over time; accept either (and text) */
function toBytes(v: unknown): Uint8Array | null {
  if (v instanceof Uint8Array) return v;
  if (v instanceof ArrayBuffer) return new Uint8Array(v);
  if (ArrayBuffer.isView(v)) return new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
  if (Array.isArray(v)) return Uint8Array.from(v as number[]);
  return typeof v === "string" ? new TextEncoder().encode(v) : null;
}

export const generatedRepository = (db: Database) => ({
  async get(key: string): Promise<Uint8Array | null> {
    const row = await withTable(db, CREATE, () => db.first<{ body: unknown }>(`SELECT body FROM store WHERE k = ?1`, key));
    return row ? toBytes(row.body) : null;
  },
  /** the ones of these keys that are stored */
  async which(keys: string[]): Promise<string[]> {
    const found: string[] = [];
    for (let i = 0; i < keys.length; i += PER_QUERY) {
      const some = keys.slice(i, i + PER_QUERY), marks = some.map((_, n) => `?${n + 1}`).join(", ");
      found.push(...(await withTable(db, CREATE, () => db.all<{ k: string }>(`SELECT k FROM store WHERE k IN (${marks})`, ...some))).map(r => r.k));
    }
    return found;
  },
  /** the first writer of a key wins (both copies are identical anyway) */
  add: (key: string, kind: string, body: Uint8Array) => withTable(db, CREATE, () => db.run(
    `INSERT INTO store (k, kind, body, created_at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (k) DO NOTHING`, key, kind, body, nowIso())),
});
export type GeneratedRepository = ReturnType<typeof generatedRepository>;
