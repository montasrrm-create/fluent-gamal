// Managing what is already uploaded: reading, status, plan, moving, cleaning, deleting. Nothing here changes content silently.
import type { JsonObject } from "../../core/http/request.ts";
import { refuse, refuseAll } from "../../core/refusal.ts";
import { BUILTIN_LESSON_IDS, metaOf, normalizeContent } from "../authoring/index.ts";
import type { TracksService } from "../tracks/index.ts";
import type { ContentFilter, ContentRepository, ContentRow, NewContent, Status, Tier } from "./content.repository.ts";
import { ID_PREFIX, nextId } from "./nextId.ts";
import { validate } from "./upload.ts";

const missing = (id: string) => refuse(`no uploaded item "${id}"`);
export interface Moved { from: ContentRow; to: ContentRow; trackName: string | null }

/** the id of a lesson, an article or a lab starts with its track, so it changes with it; a grammar unit keeps its id */
function relocated(row: ContentRow, track: string): { id: string; obj: JsonObject } {
  const data = JSON.parse(row.data) as JsonObject;
  if (row.kind === "grammar") return { id: row.id, obj: { ...data, t: track } };
  const id = track + row.id.slice(row.id.indexOf("-"));
  return { id, obj: { ...data, id } };
}

/** one change to several items; all the ids are checked before the first one */
async function each(repo: ContentRepository, ids: string[], change: (id: string) => Promise<unknown>): Promise<ContentRow[]> {
  const absent = [];
  for (const id of ids) if (!await repo.get(id)) absent.push(id);
  if (absent.length) throw refuse(`no uploaded item "${absent.join('", "')}"`, ids.length > 1 ? { note: "Nothing was changed for any of the ids." } : {});
  const rows = [];
  for (const id of ids) { await change(id); const row = await repo.get(id); if (row) rows.push(row); }
  return rows;
}

export const curationService = (repo: ContentRepository, tracks: TracksService) => {
  const get = async (id: string): Promise<ContentRow> => {
    const row = await repo.get(id);
    if (!row) throw missing(id);
    return row;
  };
  /** writes a moved item and proves that it arrived whole and the old one is gone */
  async function store(from: ContentRow, row: NewContent): Promise<ContentRow> {
    await repo.move(from.id, row);
    const to = await repo.get(row.id), gone = row.id === from.id || !await repo.get(from.id);
    if (to?.track !== row.track || to.status !== row.status || to.tier !== row.tier || !gone)
      throw refuseAll(["verification failed after the move: check list_content before telling the owner anything"], { verified: false });
    return to;
  }
  /** the text rules applied to one stored item; null = nothing to correct */
  async function clean(id: string, apply: boolean) {
    const row = await get(id), { data, summary } = normalizeContent(JSON.parse(row.data) as JsonObject);
    if (!summary) return null;
    const entry = { id, kind: row.kind, fixes: summary.count, by_rule: summary.by_rule, examples: summary.examples.slice(0, 3) };
    if (!apply) return entry;
    const json = JSON.stringify(data);
    await repo.save({ ...row, ...metaOf(row.kind, data), data: json });
    const back = await repo.get(id);
    return { ...entry, applied: !!back && back.status === row.status && back.track === row.track && back.tier === row.tier && back.data === json };
  }
  return {
    get,
    exists: async (id: string): Promise<boolean> => !!await repo.get(id),
    async list(filter: ContentFilter) {
      const { ids } = await tracks.book();
      if (filter.track && !ids.includes(filter.track)) throw refuse(`no track "${filter.track}"`, { tracks: ids });
      return repo.list(filter);
    },
    /** all the ids are checked first: one wrong id and nothing changes */
    async setStatus(ids: string[], status: Status): Promise<ContentRow[]> { return each(repo, ids, id => repo.setStatus(id, status)); },
    async setTier(ids: string[], tier: Tier): Promise<ContentRow[]> { return each(repo, ids, id => repo.setTier(id, tier)); },
    async nextId(track: string, kind: keyof typeof ID_PREFIX): Promise<string> {
      const { ids } = await tracks.book();
      if (!ids.includes(track)) throw refuse(`no track "${track}"`, { tracks: ids });
      return nextId(track, ID_PREFIX[kind], [...(await repo.list({ track, kind })).map(i => i.id), ...BUILTIN_LESSON_IDS]);
    },
    async remove(id: string): Promise<void> { if (!await repo.remove(id)) throw missing(id); },
    /** @returns null when the item is already in that track */
    async move(id: string, toTrack: string, acceptsNewId: boolean): Promise<Moved | null> {
      const from = await get(id), book = await tracks.book();
      if (!book.ids.includes(toTrack)) throw refuse(`to_track must be an existing track (${book.ids.join(", ")}). A new subject: create_track first.`);
      if (from.track === toTrack) return null;
      const next = relocated(from, toTrack);
      if (from.kind !== "grammar" && from.status === "published" && !acceptsNewId)
        throw refuse(`"${id}" is a PUBLISHED ${from.kind}: moving it changes its id (${id} -> ${next.id}), so learners lose their progress on it. If the owner accepts that, call again with acknowledge_id_change:true.`);
      const { ok, errors } = validate(from.kind, next.obj, book.ids, { why: false });          // older items may have no explanations
      if (!ok) throw refuseAll(errors);
      if (next.id !== id && await repo.get(next.id)) throw refuse(`cannot move: "${next.id}" already exists`);
      return { from, to: await store(from, { id: next.id, ...metaOf(from.kind, next.obj), tier: from.tier, status: from.status, sort: from.sort, data: JSON.stringify(next.obj) }),
        trackName: book.nameOf(toTrack) };
    },
    /** re-applies the text rules to what is stored; status, track, tier and order never change */
    async normalize(filter: ContentFilter & { id?: string }, apply: boolean) {
      const items = (await repo.list(filter)).filter(i => !filter.id || i.id === filter.id), changed = [];
      for (const { id } of items) { const entry = await clean(id, apply); if (entry) changed.push(entry); }
      return { checked: items.length, changed };
    },
  };
};
export type CurationService = ReturnType<typeof curationService>;
