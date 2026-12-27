// Everything inside one track, of every kind, and whether the learner did it. One list for «كل المواضيع» (the counter and
// the rows under a track) and for the Bit Skill, so the two can never say different things. Pure.
import type { Catalog } from "@schema/catalog";
import { unitStarted } from "./gram";
import type { State } from "./state";

export type ItemKind = "lesson" | "grammar" | "article" | "lab";
export interface TrackItem { kind: ItemKind; id: string; tier: string; done: boolean; date: string | undefined }

export function grammarItems(s: State, units: Catalog["grammar"]): TrackItem[] {
  return units.map(u => ({ kind: "grammar", id: u.id, tier: u.tier, done: unitStarted(s, u.id), date: undefined }));
}

export function trackItems(s: State, c: Catalog, track: string): TrackItem[] {
  const of = <T extends { track: string }>(list: T[]) => list.filter(x => x.track === track);
  const lessonDate = (id: string) => { const d = s.done[id]; return d && d !== true ? d.date : undefined; };
  return [
    ...of(c.lessons).map(l => ({ kind: "lesson" as const, id: l.id, tier: l.tier, done: Boolean(s.done[l.id]), date: lessonDate(l.id) })),
    ...grammarItems(s, of(c.grammar)),
    ...of(c.articles).map(a => ({ kind: "article" as const, id: a.id, tier: a.tier, done: Boolean(s.read?.[a.id]), date: s.read?.[a.id] })),
    ...of(c.labs).map(l => ({ kind: "lab" as const, id: l.id, tier: l.tier, done: Boolean(s.lab?.[l.id]?.done), date: s.lab?.[l.id]?.done })),
  ];
}
