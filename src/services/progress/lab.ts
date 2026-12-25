// Labs («تطبيق عملي»), saved in S.lab[id] (synced), short keys because it grows with what was solved. Everything the
// learner typed or picked is here, so leaving in the middle loses nothing, on this device or another one.
import { addXP } from "./rules";
import type { LabAnswer, LabEntry, State } from "./state";

/** bonus for finishing a lab the first time */
export const LAB_POINTS = 25;
const FIRST_TRY = 10, LATER = 5;
/** below this share a skill still needs work */
const WEAK = 70;

export const labOf = (s: State, id: string): LabEntry => s.lab?.[id] ?? { at: 0, run: 1, step: 0, a: {} };
const put = (s: State, id: string, entry: LabEntry): State => ({ ...s, lab: { ...s.lab, [id]: entry } });

export const openLabStep = (s: State, id: string, step: number, at: number): State => (labOf(s, id).step === step ? s : put(s, id, { ...labOf(s, id), step, at }));

export interface Answered { lab: string; key: string; skill: string }
/** an answer changed, was checked, or was shown. Points once: when a question ends in the first run, and only if it is right */
export function saveLabAnswer(s: State, { lab, key, skill }: Answered, patch: Partial<LabAnswer>, now: { at: number; today: string }): State {
  const e = labOf(s, lab), old = e.a[key], next: LabAnswer = { v: "", n: 0, s: 0, ...old, ...patch, k: skill, at: now.at };
  const saved = put(s, lab, { ...e, at: now.at, a: { ...e.a, [key]: next } });
  const earned = next.end && !old?.end && !next.r && !e.done && next.s > 0;
  return earned ? addXP(saved, next.n <= 1 && next.s === 100 ? FIRST_TRY : LATER, now.today) : saved;
}

export interface SkillScore { skill: string; score: number; weak: boolean }
/** what the answers say about each skill, the weakest first */
export function skillsOf(answers: LabAnswer[]): SkillScore[] {
  const by = new Map<string, number[]>();
  for (const a of answers) if (a.end) by.set(a.k, [...(by.get(a.k) ?? []), a.s]);
  return [...by].map(([skill, list]) => { const score = Math.round(list.reduce((n, x) => n + x, 0) / list.length); return { skill, score, weak: score < WEAK }; })
    .sort((a, b) => a.score - b.score);
}
/** `keys`: the questions the lab has now (an answer to a question that was changed since does not count) */
export function labScore(e: LabEntry, keys: string[]): { score: number; firstTry: number; tries: number; shown: number } {
  const list = keys.flatMap(k => { const a = e.a[k]; return a ? [a] : []; });
  return { score: keys.length ? Math.round(list.reduce((n, a) => n + a.s, 0) / keys.length) : 0, firstTry: list.filter(a => a.n === 1 && a.s === 100 && !a.r).length, tries: list.reduce((n, a) => n + a.n, 0), shown: list.filter(a => a.r).length };
}

/** the first time gives the bonus; the best score stays */
export function finishLab(s: State, id: string, score: number, now: { at: number; today: string }): State {
  const e = labOf(s, id), saved = put(s, id, { ...e, at: now.at, done: e.done ?? now.today, best: Math.max(e.best ?? 0, score) });
  return e.done ? saved : addXP(saved, LAB_POINTS, now.today);
}
/** from the beginning: the old answers go, that it was finished and the best score stay */
export const restartLab = (s: State, id: string, at: number): State => { const e = labOf(s, id); return put(s, id, { ...e, at, run: e.run + 1, step: 0, a: {} }); };
