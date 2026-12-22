import type { Database } from "../../core/db/database.ts";
import { nowIso } from "../../core/time.ts";
import type { Kind, Meta } from "../authoring/index.ts";

export type Status = "draft" | "published";
export type Tier = "free" | "pro";
export interface ContentCard extends Meta { id: string; tier: Tier; sort: number }
export interface ContentInfo extends ContentCard { status: Status; created_at: string; updated_at: string }
export interface ContentRow extends ContentInfo { data: string }
export type NewContent = Omit<ContentRow, "created_at" | "updated_at">;
export interface ContentFilter { kind?: Kind | null; track?: string | null; status?: Status | null }

const CARD = `id, kind, track, title, level, minutes, tier, sort`;

export const contentRepository = (db: Database) => {
  const save = (c: NewContent) => db.run(
    `INSERT INTO content (id, kind, track, title, level, minutes, tier, status, sort, data, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11)
     ON CONFLICT (id) DO UPDATE SET kind = excluded.kind, track = excluded.track, title = excluded.title,
       level = excluded.level, minutes = excluded.minutes, tier = excluded.tier, status = excluded.status,
       sort = excluded.sort, data = excluded.data, updated_at = excluded.updated_at`,
    c.id, c.kind, c.track, c.title, c.level, c.minutes, c.tier, c.status, c.sort, c.data, nowIso());
  const remove = (id: string) => db.run(`DELETE FROM content WHERE id = ?1`, id);
  return {
    save, remove,
    get: (id: string) => db.first<ContentRow>(`SELECT * FROM content WHERE id = ?1`, id),
    /** published items, metadata only (the CASTs below: PostgreSQL must be told the type of a value that may be null) */
    catalog: () => db.all<ContentCard>(`SELECT ${CARD} FROM content WHERE status = 'published' ORDER BY kind, track, sort, id`),
    list: ({ kind = null, track = null, status = null }: ContentFilter = {}) => db.all<ContentInfo>(
      `SELECT ${CARD}, status, created_at, updated_at FROM content
       WHERE (CAST(?1 AS TEXT) IS NULL OR kind = ?1) AND (CAST(?2 AS TEXT) IS NULL OR track = ?2) AND (CAST(?3 AS TEXT) IS NULL OR status = ?3)
       ORDER BY kind, track, sort, id`, kind, track, status),
    nextSort: async (kind: Kind, track: string) =>
      (await db.first<{ s: number }>(`SELECT COALESCE(MAX(sort), 0) + 10 AS s FROM content WHERE kind = ?1 AND track = ?2`, kind, track))?.s ?? 10,
    setStatus: (id: string, status: Status) => db.run(`UPDATE content SET status = ?2, updated_at = ?3 WHERE id = ?1`, id, status, nowIso()),
    setTier: (id: string, tier: Tier) => db.run(`UPDATE content SET tier = ?2, updated_at = ?3 WHERE id = ?1`, id, tier, nowIso()),
    /** the new row is written before the old one is dropped: content is never lost */
    async move(oldId: string, row: NewContent): Promise<void> {
      await save(row);
      if (oldId !== row.id) await remove(oldId);
    },
  };
};
export type ContentRepository = ReturnType<typeof contentRepository>;
