// The checks of one upload that need more than the object itself: its new track and the call's options. Pure.
import { isObject, type JsonObject } from "../../core/http/request.ts";
import { validateArticle, validateGrammar, validateLab, validateLesson, type Checked, type CheckOptions, type Kind } from "../authoring/index.ts";
import type { TrackBook, TrackInput, TracksService } from "../tracks/index.ts";

export interface UploadOptions { publish?: unknown; tier?: unknown; sort?: unknown; /** true = a second copy on purpose */ again?: unknown }

export const validate = (kind: Kind, obj: unknown, trackIds: string[], options?: CheckOptions): Checked =>
  ({ lesson: validateLesson, grammar: validateGrammar, article: validateArticle, lab: validateLab })[kind](obj, trackIds, options);

export function optionErrors({ publish, tier, sort }: UploadOptions): string[] {
  return [
    ...(tier === undefined || tier === "free" || tier === "pro" ? [] : [`tier: must be "free" or "pro"`]),
    ...(sort === undefined || (Number.isInteger(sort) && Math.abs(sort as number) < 1e6) ? [] : [`sort: must be an integer`]),
    ...(publish === undefined || typeof publish === "boolean" ? [] : [`publish: must be true or false`]),
  ];
}
const TRACK_RULE: Record<Kind, (track: string) => string> = {
  lesson: id => `its id must start with "${id}-p"`, article: id => `its id must start with "${id}-a"`, lab: id => `its id must start with "${id}-lab"`, grammar: id => `its t must be "${id}"`,
};
/**
 * new_track inside the lesson/unit creates its track in the same call. Why: AI apps keep the tool list they saw when the connector
 * was added, so they may not have create_track at all; the uploaded object is free-form, so this works with any old tool list.
 * @returns the object without it, the track to create (null = none, or it already exists) and the problems
 */
export function takeNewTrack(kind: Kind, uploaded: unknown, book: TrackBook, tracks: TracksService): { obj: unknown; newTrack: TrackInput | null; errors: string[] } {
  if (!isObject(uploaded) || uploaded.new_track === undefined) return { obj: uploaded, newTrack: null, errors: [] };
  const { new_track: def, ...obj } = uploaded;
  if (!isObject(def)) return { obj, newTrack: null, errors: ["new_track.must be an object {id, name, skill?, desc?, icon?, color?}"] };
  const errors: string[] = [], used = kind === "grammar" ? obj.t : String(obj.id || "").split("-")[0];
  if (used !== def.id) errors.push(`id: "${def.id}" does not match this ${kind} (${TRACK_RULE[kind](String(def.id))})`);
  const old = book.created.find(t => t.id === def.id), same = !!old && typeof def.name === "string" && old.name === def.name.trim();   // a retry, or the track's next lesson
  if (!same) errors.push(...tracks.newTrackErrors(def, book));
  return { obj, newTrack: same ? null : def as JsonObject as unknown as TrackInput, errors: errors.map(e => `new_track.${e}`) };
}
