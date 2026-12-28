// Creating and replacing content. Everything is validated first; the answer is always read back from the database.
import type { JsonObject } from "../../core/http/request.ts";
import { refuse, refuseAll } from "../../core/refusal.ts";
import { GRAMMAR_ID, metaOf, normalizeContent, sizeError, type FixSummary, type Kind } from "../authoring/index.ts";
import type { Track, TrackInput, TracksService } from "../tracks/index.ts";
import { stable } from "../repeats/index.ts";
import type { ContentRepository, ContentRow, NewContent, Tier } from "./content.repository.ts";
import { applyChanges, type Changes } from "./patch.ts";
import { optionErrors, takeNewTrack, validate, type UploadOptions } from "./upload.ts";

export interface Uploaded { row: ContentRow; created: boolean; createdTrack: Track | null; trackName: string | null; fixed: FixSummary | null; dryRun?: true; /** already stored exactly like this: nothing was written */ unchanged?: true }
const HINT = { hint: "Fix every error above and send the full object again. See get_authoring_guide." };

/** an item without its own id and track number: two of these that match are the same content twice */
const body = (data: JsonObject): string => stable({ ...data, id: undefined, t: undefined });

/** new items: published, Pro, last in their track; existing items keep what they have */
function toRow(kind: Kind, obj: JsonObject, existing: ContentRow | null, { publish, tier, sort }: UploadOptions): Omit<NewContent, "sort"> & { sort?: number } {
  const status = publish === undefined ? existing?.status ?? "published" : publish ? "published" : "draft";
  return { id: obj.id as string, ...metaOf(kind, obj), status, tier: tier as Tier | undefined ?? existing?.tier ?? "pro",
    sort: sort as number | undefined ?? existing?.sort, data: JSON.stringify(obj) };
}

/** an upload that passed every check */
interface Passed { kind: Kind; obj: JsonObject; newTrack: TrackInput | null; book: Awaited<ReturnType<TracksService["book"]>> }

/** a repeated upload that only got a new id would leave the learners two copies */
async function refuseCopy(repo: ContentRepository, kind: Kind, obj: JsonObject): Promise<void> {
  const { title } = metaOf(kind, obj), wanted = body(obj);
  for (const item of (await repo.list({ kind })).filter(i => i.title === title)) {
    const row = await repo.get(item.id);
    if (row && body(normalizeContent(JSON.parse(row.data) as JsonObject).data as JsonObject) === wanted)
      throw refuseAll([`already done: exactly this ${kind} is already stored as "${row.id}" (${row.status}, track "${row.track}"). Do NOT upload it again; tell the owner it is there. Only if the owner wants a second copy, send again:true.`]);
  }
}
/** the same object with the same options as what is stored: a repeat */
function sameAs(kind: Kind, obj: JsonObject, existing: ContentRow, options: UploadOptions): boolean {
  const would = toRow(kind, obj, existing, options);
  return would.status === existing.status && would.tier === existing.tier && would.sort === existing.sort && stable(obj) === stable(JSON.parse(existing.data));
}

export const publishingService = (repo: ContentRepository, tracks: TracksService) => {
  /** what the validator cannot know: is the linked drill there, is the id free, does the track stay the same */
  async function storedProblems(kind: Kind, obj: JsonObject, existing: ContentRow | null): Promise<void> {
    if (existing && existing.kind !== kind) throw refuseAll([`id: "${existing.id}" is already used by a ${existing.kind}`]);
    const { track } = metaOf(kind, obj);
    if (existing && existing.track !== track)
      throw refuseAll([`track: "${existing.id}" is stored in track "${existing.track}"; an upload never changes the track of existing content. Use move_content if the owner asked for it.`]);
  }
  async function drillError(kind: Kind, obj: JsonObject): Promise<string | null> {
    if (kind !== "lesson" || typeof obj.drill !== "string" || !GRAMMAR_ID.test(obj.drill)) return null;
    return (await repo.get(obj.drill))?.kind === "grammar" ? null : `drill: no uploaded grammar unit "${obj.drill}" — upload it first or use a built-in id`;
  }
  async function check(kind: Kind, uploaded: unknown, options: UploadOptions): Promise<{ obj: JsonObject; newTrack: TrackInput | null; book: Awaited<ReturnType<TracksService["book"]>> }> {
    const book = await tracks.book(), { obj, newTrack, errors: trackErrors } = takeNewTrack(kind, uploaded, book, tracks);
    const checked = validate(kind, obj, newTrack && !trackErrors.length ? [...book.ids, newTrack.id] : book.ids);
    const size = checked.ok ? sizeError(obj) : null;
    const errors = [...checked.errors, ...trackErrors, ...(size ? [size] : []), ...optionErrors(options)];
    const drill = errors.length ? null : await drillError(kind, obj as JsonObject);
    if (drill) errors.push(drill);
    if (errors.length) throw refuseAll(errors, HINT);
    return { obj: obj as JsonObject, newTrack, book };
  }
  /** what an upload would store */
  async function preview(kind: Kind, obj: JsonObject, existing: ContentRow | null, options: UploadOptions) {
    const would = toRow(kind, obj, existing, options), stamp = existing?.updated_at ?? "";
    const row: ContentRow = { ...would, sort: would.sort ?? await repo.nextSort(kind, would.track), created_at: existing?.created_at ?? stamp, updated_at: stamp };
    return { row, created: !existing, createdTrack: null, dryRun: true as const };
  }
  /** stores a checked item (creating its new track first) and reads it back */
  async function write({ kind, obj, newTrack, book }: Passed, existing: ContentRow | null, options: UploadOptions) {
    const createdTrack = newTrack ? await tracks.insert(newTrack, book) : null;      // everything else is valid: only now create the track
    if (newTrack && !createdTrack) throw refuseAll(["verification failed: the new track was not stored; nothing was uploaded"], { verified: false });
    const draft = toRow(kind, obj, existing, options), row = { ...draft, sort: draft.sort ?? await repo.nextSort(kind, draft.track) };
    await repo.save(row);
    const back = await repo.get(row.id);
    if (back?.status !== row.status || back.track !== row.track || back.tier !== row.tier)
      throw refuseAll([`verification failed: the stored item does not match (stored: ${back ? `${back.track}/${back.status}/${back.tier}` : "nothing"}). Do not tell the owner it was published.`], { verified: false });
    return { row: back, created: !existing, createdTrack, trackName: createdTrack?.name ?? book.nameOf(back.track) };
  }
  const api = {
    /** the stored item with a few parts changed, then saved exactly as an upload would save it */
    async patch(id: string, changes: Changes, options: UploadOptions, dryRun = false): Promise<Uploaded> {
      const row = await repo.get(id);
      if (!row) throw refuse(`no uploaded item "${id}"`);
      return api.upsert(row.kind, applyChanges(normalizeContent(JSON.parse(row.data) as JsonObject).data as JsonObject, changes), options, dryRun);
    },
    /** new items are published unless publish:false; existing items keep their status, tier and order unless told otherwise */
    async upsert(kind: Kind, input: unknown, options: UploadOptions, dryRun = false): Promise<Uploaded> {
      const clean = normalizeContent(input), { obj, newTrack, book } = await check(kind, clean.data, options);
      const existing = await repo.get(obj.id as string);
      await storedProblems(kind, obj, existing);
      if (!existing && options.again !== true && options.again !== "true") await refuseCopy(repo, kind, obj);
      // every check has passed; a dry run says what would be stored and writes nothing
      if (dryRun) return { ...await preview(kind, obj, existing, options), trackName: newTrack?.name ?? book.nameOf(metaOf(kind, obj).track), fixed: clean.summary };
      if (existing && !newTrack && sameAs(kind, obj, existing, options))
        return { row: existing, created: false, createdTrack: null, trackName: book.nameOf(existing.track), fixed: clean.summary, unchanged: true };
      return { ...await write({ kind, obj, newTrack, book }, existing, options), fixed: clean.summary };
    },
  };
  return api;
};
export type PublishingService = ReturnType<typeof publishingService>;
