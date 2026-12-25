// Lessons and grammar units live in `content`, reading articles in `articles` (the same columns). Why two: `content` was created
// with a rule that allows only its two kinds, and a live table's rule cannot be changed without copying the table. An id says
// where it lives ("hp-a01" is an article), so nobody outside this file needs to know.
import type { Database } from "../../core/db/database.ts";
import { withTable } from "../../core/db/selfCreating.ts";
import { nowIso } from "../../core/time.ts";
import { ARTICLE_ID, type Kind, type Meta } from "../authoring/index.ts";

export type Status = "draft" | "published";
export type Tier = "free" | "pro";
export interface ContentCard extends Meta { id: string; tier: Tier; sort: number }
export interface ContentInfo extends ContentCard { status: Status; created_at: string; updated_at: string }
export interface ContentRow extends ContentInfo { data: string }
export type NewContent = Omit<ContentRow, "created_at" | "updated_at">;
export interface ContentFilter { kind?: Kind | null; track?: string | null; status?: Status | null }

/** same as migrations/0007_articles.sql */
const CREATE_ARTICLES = [`CREATE TABLE IF NOT EXISTS articles (id TEXT PRIMARY KEY, kind TEXT NOT NULL, track TEXT NOT NULL, title TEXT NOT NULL, level TEXT, minutes INTEGER,
  tier TEXT NOT NULL DEFAULT 'pro', status TEXT NOT NULL DEFAULT 'draft', sort INTEGER NOT NULL DEFAULT 0, data TEXT NOT NULL, created_at TEXT NOT NULL, updated_at TEXT NOT NULL,
  CHECK (kind = 'article'), CHECK (tier IN ('free', 'pro')), CHECK (status IN ('draft', 'published')))`];
/** never built from anything but these two names */
const tableOf = (id: string): "content" | "articles" => ARTICLE_ID.test(id) ? "articles" : "content";
const CARD = `id, kind, track, title, level, minutes, tier, sort`;

export const contentRepository = (db: Database) => {
  const safe = <T>(work: () => Promise<T>) => withTable(db, CREATE_ARTICLES, work);
  const save = (c: NewContent) => safe(() => db.run(
    `INSERT INTO ${tableOf(c.id)} (id, kind, track, title, level, minutes, tier, status, sort, data, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11)
     ON CONFLICT (id) DO UPDATE SET kind = excluded.kind, track = excluded.track, title = excluded.title,
       level = excluded.level, minutes = excluded.minutes, tier = excluded.tier, status = excluded.status,
       sort = excluded.sort, data = excluded.data, updated_at = excluded.updated_at`,
    c.id, c.kind, c.track, c.title, c.level, c.minutes, c.tier, c.status, c.sort, c.data, nowIso()));
  const remove = (id: string) => safe(() => db.run(`DELETE FROM ${tableOf(id)} WHERE id = ?1`, id));
  /** the same question to both tables, articles last */
  const both = async <T>(ask: (table: string) => Promise<T[]>) => [...await ask("content"), ...await safe(() => ask("articles"))];
  return {
    save, remove,
    get: (id: string) => safe(() => db.first<ContentRow>(`SELECT * FROM ${tableOf(id)} WHERE id = ?1`, id)),
    /** published items, metadata only (the CASTs below: PostgreSQL must be told the type of a value that may be null) */
    catalog: () => both(table => db.all<ContentCard>(`SELECT ${CARD} FROM ${table} WHERE status = 'published' ORDER BY kind, track, sort, id`)),
    list: ({ kind = null, track = null, status = null }: ContentFilter = {}) => both(table => db.all<ContentInfo>(
      `SELECT ${CARD}, status, created_at, updated_at FROM ${table}
       WHERE (CAST(?1 AS TEXT) IS NULL OR kind = ?1) AND (CAST(?2 AS TEXT) IS NULL OR track = ?2) AND (CAST(?3 AS TEXT) IS NULL OR status = ?3)
       ORDER BY kind, track, sort, id`, kind, track, status)),
    nextSort: (kind: Kind, track: string) => safe(async () =>
      (await db.first<{ s: number }>(`SELECT COALESCE(MAX(sort), 0) + 10 AS s FROM ${kind === "article" ? "articles" : "content"} WHERE kind = ?1 AND track = ?2`, kind, track))?.s ?? 10),
    setStatus: (id: string, status: Status) => safe(() => db.run(`UPDATE ${tableOf(id)} SET status = ?2, updated_at = ?3 WHERE id = ?1`, id, status, nowIso())),
    setTier: (id: string, tier: Tier) => safe(() => db.run(`UPDATE ${tableOf(id)} SET tier = ?2, updated_at = ?3 WHERE id = ?1`, id, tier, nowIso())),
    /** the new row is written before the old one is dropped: content is never lost */
    async move(oldId: string, row: NewContent): Promise<void> {
      await save(row);
      if (oldId !== row.id) await remove(oldId);
    },
  };
};
export type ContentRepository = ReturnType<typeof contentRepository>;
