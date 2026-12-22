// The personal path: the one thing «كمّل» opens next. Lessons from the learner's interests at their level with that
// level's grammar woven in (one unit after every 2 lessons), then the next level up, then the easier ones, then the
// other tracks. Only what this learner may open: a locked item is never a step. Pure.
import type { Catalog, GrammarCard, LessonCard, Track } from "@schema/catalog";
import { LEVELS, type Level } from "@schema/level";
import { isLocked, type Plan } from "../content/plan";
import { unitStarted } from "../progress/gram";
import { profileOf } from "../progress/profile";
import type { State } from "../progress/state";

const UNIT_EVERY = 2, UNIT_MINUTES = 4;

export interface PathInput { state: State; catalog: Catalog; plan: Plan }
export interface PathStep { kind: "lesson" | "grammar"; id: string; title: string; level: Level; track: string; minutes: number; done: boolean; resume?: boolean; step?: number }

/** the default interests: everything except explicit (+18) tracks, which only an explicit choice adds */
export const safeTracks = (tracks: Track[]): string[] => tracks.filter(t => !t.explicit).map(t => t.id);
export function interestsOf({ state, catalog }: PathInput): string[] {
  const own = profileOf(state).interests;
  return own.length ? own : safeTracks(catalog.tracks);
}
const isExplicit = (c: Catalog, track: string) => c.tracks.some(t => t.id === track && t.explicit);

const open = <T extends { tier: string }>(list: T[], plan: Plan) => list.filter(x => !isLocked(x, plan));
const lessonStep = (s: State, l: LessonCard): PathStep => ({ kind: "lesson", id: l.id, title: l.title, level: l.lvl, track: l.track, minutes: l.minutes, done: Boolean(s.done[l.id]) });
const unitStep = (s: State, u: GrammarCard): PathStep => ({ kind: "grammar", id: u.id, title: u.title, level: u.lvl, track: u.track, minutes: UNIT_MINUTES, done: unitStarted(s, u.id) });

/** the learner's level, moved to the nearest one there is content for */
export function startLevel(x: PathInput): Level {
  const want = profileOf(x.state).level ?? "A2";
  const have = LEVELS.filter(lv => [...open(x.catalog.lessons, x.plan), ...open(x.catalog.grammar, x.plan)].some(c => c.lvl === lv));
  return have.find(lv => LEVELS.indexOf(lv) >= LEVELS.indexOf(want)) ?? have.at(-1) ?? want;
}

/** one level: the interests' lessons with a unit after every 2, then the units left */
function levelSteps(x: PathInput, lv: Level, mine: string[]): PathStep[] {
  const own = (t: string) => (mine.includes(t) ? 1 : 0);
  const units = open(x.catalog.grammar, x.plan).filter(u => u.lvl === lv).sort((a, b) => own(b.track) - own(a.track)).map(u => unitStep(x.state, u));
  const lessons = open(x.catalog.lessons, x.plan).filter(l => l.lvl === lv && mine.includes(l.track));
  const woven = lessons.flatMap((l, i) => [lessonStep(x.state, l), ...((i + 1) % UNIT_EVERY === 0 ? units.splice(0, 1) : [])]);
  return [...woven, ...units];
}

export function pathList(x: PathInput): PathStep[] {
  const mine = interestsOf(x), start = LEVELS.indexOf(startLevel(x));
  const levels = [...LEVELS.slice(start), ...LEVELS.slice(0, start).reverse()];
  const others = levels.flatMap(lv => open(x.catalog.lessons, x.plan)
    .filter(l => l.lvl === lv && !mine.includes(l.track) && !isExplicit(x.catalog, l.track)).map(l => lessonStep(x.state, l)));
  return [...levels.flatMap(lv => levelSteps(x, lv, mine)), ...others];
}

/** what the learner was in the middle of (S.cur) comes first */
function resumed(x: PathInput): PathStep | null {
  const c = x.state.cur;
  if (!c) return null;
  const lesson = c["k"] === "l" ? open(x.catalog.lessons, x.plan).find(l => l.id === c["id"]) : undefined;
  const unit = c["k"] === "g" ? open(x.catalog.grammar, x.plan).find(u => u.id === c["id"]) : undefined;
  const s = lesson ? lessonStep(x.state, lesson) : unit ? unitStep(x.state, unit) : null;
  return s && !s.done ? { ...s, resume: true, step: typeof c["step"] === "number" ? c["step"] : 0 } : null;
}

export const pathNext = (x: PathInput): PathStep | null => resumed(x) ?? pathList(x).find(s => !s.done) ?? null;

/** how far through their own level */
export function levelProgress(x: PathInput): { level: Level; total: number; done: number } {
  const level = startLevel(x), mine = interestsOf(x);
  const steps = pathList(x).filter(s => s.level === level && (s.kind === "grammar" || mine.includes(s.track)));
  return { level, total: steps.length, done: steps.filter(s => s.done).length };
}

/** Pro items a free learner would get (a gentle teaser on the home page only) */
export function lockedCount(x: PathInput): number {
  const mine = interestsOf(x);
  return [...x.catalog.lessons, ...x.catalog.grammar].filter(c => isLocked(c, x.plan) && (mine.includes(c.track) || !isExplicit(x.catalog, c.track))).length;
}
