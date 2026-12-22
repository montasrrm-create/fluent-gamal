// «اتمرّن على نوع واحد», saved in S.prac[type] (synced), short keys because it grows with what was practised:
// s = items seen this cycle ("<lesson>:<n>"), n = cycle number; the round in the middle: q = its items (c = the lesson
// of a story or passage, rd = it was read), i = how many are behind, r = right answers, p = points; at = last answer.
import type { PracEntry, State } from "./state";

export const practiceOf = (s: State, type: string): PracEntry => s.prac?.[type] ?? {};
export const putPractice = (s: State, type: string, entry: PracEntry): State => ({ ...s, prac: { ...s.prac, [type]: entry } });

const seen = (e: PracEntry, id: string): string[] => (e.s?.includes(id) ? e.s : [...(e.s ?? []), id]);

/** one item of the round is finished; the questions of a story are the ones of its lesson, in order */
export function practised(s: State, type: string, got: { id: string; right: number; points: number }, at: number): State {
  const { id } = got, e = practiceOf(s, type), i = (e.c ? Number(id.slice(id.lastIndexOf(":") + 1)) : e.q?.indexOf(id) ?? -1) + 1;
  return putPractice(s, type, { ...e, s: e.c ? e.s ?? [] : seen(e, id), i: i || (e.i ?? 0), r: (e.r ?? 0) + got.right, p: (e.p ?? 0) + got.points, at });
}

/** the story or passage was read: it counts as seen, its questions are what is left */
export function readThrough(s: State, type: string, { id, points }: { id: string; points: number }, at: number): State {
  const e = practiceOf(s, type);
  return putPractice(s, type, { ...e, s: seen(e, id), rd: 1, p: (e.p ?? 0) + points, at });
}

/** the round is over: only what was seen stays */
export function closeRound(s: State, type: string, at: number): State {
  const e = practiceOf(s, type);
  return putPractice(s, type, { s: e.s ?? [], n: e.n ?? 0, at });
}
