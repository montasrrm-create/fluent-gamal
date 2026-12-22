import type { Database } from "../../core/db/database.ts";
import { nowIso } from "../../core/time.ts";
import { withTable } from "../../core/db/selfCreating.ts";
import type { JsonObject } from "../../core/http/request.ts";

const COLUMNS = `id, name, descr, icon, color, sort, metadata, created_at, updated_at`;
const CREATE = [`CREATE TABLE IF NOT EXISTS tracks (id TEXT PRIMARY KEY, name TEXT NOT NULL, descr TEXT NOT NULL DEFAULT '', icon TEXT, color TEXT,
  sort INTEGER NOT NULL DEFAULT 0, metadata TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`];   // same as migrations/0006_tracks.sql

export interface TrackFields { id: string; name: string; desc: string; icon: string | null; color: string | null; sort: number; metadata: JsonObject | null }
export interface Track extends TrackFields { created_at: string; updated_at: string }
interface Row { id: string; name: string; descr: string; icon: string | null; color: string | null; sort: number; metadata: string | null; created_at: string; updated_at: string }

const toTrack = ({ descr, metadata, ...r }: Row): Track => ({ ...r, desc: descr, metadata: metadata ? JSON.parse(metadata) as JsonObject : null });
const metaText = (t: TrackFields) => t.metadata ? JSON.stringify(t.metadata) : null;

export const tracksRepository = (db: Database) => {
  const safe = <T>(work: () => Promise<T>) => withTable(db, CREATE, work);
  return {
    list: () => safe(async () => (await db.all<Row>(`SELECT ${COLUMNS} FROM tracks ORDER BY sort, id`)).map(toTrack)),
    get: (id: string) => safe(async () => { const r = await db.first<Row>(`SELECT ${COLUMNS} FROM tracks WHERE id = ?1`, id); return r && toTrack(r); }),
    /** tracks with at least one published item: what learners may see */
    listPublic: () => safe(async () => (await db.all<Row>(`SELECT ${COLUMNS} FROM tracks t WHERE EXISTS
      (SELECT 1 FROM content c WHERE c.track = t.id AND c.status = 'published') ORDER BY sort, id`)).map(toTrack)),
    nextSort: () => safe(async () => (await db.first<{ s: number }>(`SELECT COALESCE(MAX(sort), 0) + 10 AS s FROM tracks`))?.s ?? 10),
    insert: (t: TrackFields) => safe(() => db.run(`INSERT INTO tracks (${COLUMNS}) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8)`,
      t.id, t.name, t.desc, t.icon, t.color, t.sort, metaText(t), nowIso())),
    update: (t: TrackFields) => safe(() => db.run(
      `UPDATE tracks SET name = ?2, descr = ?3, icon = ?4, color = ?5, sort = ?6, metadata = ?7, updated_at = ?8 WHERE id = ?1`,
      t.id, t.name, t.desc, t.icon, t.color, t.sort, metaText(t), nowIso())),
  };
};
export type TracksRepository = ReturnType<typeof tracksRepository>;
