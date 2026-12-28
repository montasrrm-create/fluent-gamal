// Everything that exists, built-in and uploaded, in one view: per track, and for the overlap check.
import { refuse } from "../../core/refusal.ts";
import { BUILTIN_GRAMMAR, BUILTIN_LESSONS, TRACKS_INFO } from "../authoring/index.ts";
import type { TracksService } from "../tracks/index.ts";
import type { ContentRepository } from "./content.repository.ts";
import { similarity } from "./similarity.ts";

const trackOf = (lessonId: string) => lessonId.split("-")[0] ?? "";
const builtinLessons = (track: string) => BUILTIN_LESSONS.filter(l => trackOf(l.id) === track);
const builtinUnits = (track: string) => BUILTIN_GRAMMAR.filter(g => g.t === track);
/** what to leave out: the new subject's own track and/or the item itself */
export interface Exclude { track?: string | null; item?: string; keepOwnItems?: boolean }

/** every track with its description and every item in it */
async function everything(repo: ContentRepository, tracks: TracksService) {
  const book = await tracks.book(), { created } = book, all = await repo.list();
  const uploaded = (track: string) => all.filter(u => u.track === track).map(({ id, kind, title, level, status, tier, sort }) => ({ id, kind, title, level, status, tier, sort }));
  return [...TRACKS_INFO.map(t => ({ ...t, skill: book.skillOf(t.id), builtin: true, builtin_lessons: builtinLessons(t.id), builtin_grammar_units: builtinUnits(t.id), uploaded: uploaded(t.id) })),
    ...created.map(({ id, name, desc, icon, color, sort }) => ({ id, name, skill: book.skillOf(id), desc, icon, color, sort, builtin: false, uploaded: uploaded(id) }))];
}
type FullTrack = Awaited<ReturnType<typeof everything>>[number];
/** one track as a few numbers: the whole list stays short however much is uploaded */
function counted(t: FullTrack) {
  const count = (status: string) => t.uploaded.filter(u => u.status === status).length;
  const builtin = "builtin_lessons" in t ? t.builtin_lessons.length + t.builtin_grammar_units.length : 0;
  return { id: t.id, name: t.name, skill: t.skill, builtin: t.builtin, ...("explicit" in t && t.explicit ? { explicit: true } : {}),
    counts: { builtin, published: count("published"), draft: count("draft") } };
}

export const libraryService = (repo: ContentRepository, tracks: TracksService) => ({
  /** every track with counts; detail = also its description and every item in it */
  async overview(detail = false) {
    const all = await everything(repo, tracks);
    return detail ? all : all.map(counted);
  },
  async track(id: string) {
    const book = await tracks.book(), builtin = TRACKS_INFO.find(t => t.id === id), own = book.created.find(t => t.id === id);
    if (!builtin && !own) throw refuse(`no track "${id}"`, { tracks: [...TRACKS_INFO, ...book.created].map(t => ({ id: t.id, name: t.name })) });
    const uploaded = await repo.list({ track: id }), count = (status: string) => uploaded.filter(u => u.status === status).length;
    return { track: { ...(builtin ?? own), skill: book.skillOf(id), builtin: !!builtin }, builtin_lessons: builtinLessons(id), builtin_grammar_units: builtinUnits(id),
      uploaded, counts: { uploaded: uploaded.length, published: count("published"), draft: count("draft") } };
  },
  /** compares a subject with all tracks and all content */
  async similar(topic: string, exclude: Exclude = {}, everyTrack = false) {
    const book = await tracks.book(), { created } = book, uploaded = await repo.list();
    const known = [...TRACKS_INFO.map(t => ({ ...t, builtin: true, titles: [...builtinLessons(t.id), ...builtinUnits(t.id)].map(x => x.ar) })),
      ...created.map(t => ({ id: t.id, name: t.name, skill: book.skillOf(t.id), desc: t.desc, titles: uploaded.filter(u => u.track === t.id).map(u => u.title) }))];
    const items = [...BUILTIN_LESSONS.map(l => ({ id: l.id, track: trackOf(l.id), title: l.ar, status: "built-in" })),
      ...BUILTIN_GRAMMAR.map(g => ({ id: g.id, track: g.t, title: g.ar, status: "built-in" })),
      ...uploaded.map(({ id, track, title, status }) => ({ id, track, title, status }))];
    const others = known.filter(t => t.id !== exclude.track);
    const found = similarity(topic, { tracks: others,
      items: items.filter(i => i.id !== exclude.item && (exclude.keepOwnItems || i.track !== exclude.track)) });
    // one short line per track is enough to judge by meaning; descriptions only on request (list_tracks has them too)
    return { ...found, ...(everyTrack ? { all_tracks: others.map(t => ({ id: t.id, name: t.name, skill: book.skillOf(t.id), desc: t.desc })) }
      : { tracks: others.map(t => `${t.id}: ${book.skillOf(t.id) ?? t.name}`) }) };
  },
  async ids(): Promise<string[]> { return (await repo.list()).map(i => i.id); },
});
export type LibraryService = ReturnType<typeof libraryService>;
