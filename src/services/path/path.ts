// The personal path: the one thing «كمّل» opens next. Lessons of the chosen tracks from the easiest level up (or from a
// level saved by an older version), with those tracks' grammar woven in (one unit after every 2 lessons), then the
// easier ones. Nothing outside the chosen tracks (scope.ts), and a locked item is never a step. Pure.
import type { Catalog, GrammarCard, LessonCard } from "@schema/catalog";
import { LEVELS, type Level } from "@schema/level";
import { isLocked, type Plan } from "../content/plan";
import { unitStarted } from "../progress/gram";
import { profileOf } from "../progress/profile";
import type { State } from "../progress/state";
import { isTheirs, scopeLessons, scopeUnits } from "./scope";

const UNIT_EVERY = 2, UNIT_MINUTES = 4;

export interface PathInput { state: State; catalog: Catalog; plan: Plan }
export interface PathStep { kind: "lesson" | "grammar"; id: string; title: string; level: Level; track: string; minutes: number; done: boolean; resume?: boolean; step?: number }

const open = <T extends { tier: string }>(list: T[], plan: Plan) => list.filter(x => !isLocked(x, plan));
const lessonStep = (s: State, l: LessonCard): PathStep => ({ kind: "lesson", id: l.id, title: l.title, level: l.lvl, track: l.track, minutes: l.minutes, done: Boolean(s.done[l.id]) });
const unitStep = (s: State, u: GrammarCard): PathStep => ({ kind: "grammar", id: u.id, title: u.title, level: u.lvl, track: u.track, minutes: UNIT_MINUTES, done: unitStarted(s, u.id) });

/** where to start: a saved level (only ever used to order) or the easiest, moved to one the chosen tracks have */
export function startLevel(x: PathInput): Level {
  const want = profileOf(x.state).level ?? "A1";
  const mine = [...open(scopeLessons(x), x.plan), ...open(scopeUnits(x), x.plan)];
  const have = LEVELS.filter(lv => mine.some(c => c.lvl === lv));
  return have.find(lv => LEVELS.indexOf(lv) >= LEVELS.indexOf(want)) ?? have.at(-1) ?? want;
}

/** one level: the lessons with a unit after every 2, then the units left */
function levelSteps(x: PathInput, lv: Level): PathStep[] {
  const units = open(scopeUnits(x), x.plan).filter(u => u.lvl === lv).map(u => unitStep(x.state, u));
  const lessons = open(scopeLessons(x), x.plan).filter(l => l.lvl === lv);
  const woven = lessons.flatMap((l, i) => [lessonStep(x.state, l), ...((i + 1) % UNIT_EVERY === 0 ? units.splice(0, 1) : [])]);
  return [...woven, ...units];
}

export function pathList(x: PathInput): PathStep[] {
  const start = LEVELS.indexOf(startLevel(x));
  return [...LEVELS.slice(start), ...LEVELS.slice(0, start).reverse()].flatMap(lv => levelSteps(x, lv));
}

/** what the learner was in the middle of (S.cur) comes first. A step the old path started in a track they never chose
 *  is not theirs, so it does not come back */
function resumed(x: PathInput): PathStep | null {
  const c = x.state.cur;
  if (!c) return null;
  const lesson = c["k"] === "l" ? open(x.catalog.lessons, x.plan).find(l => l.id === c["id"]) : undefined;
  const unit = c["k"] === "g" ? open(x.catalog.grammar, x.plan).find(u => u.id === c["id"]) : undefined;
  const card = lesson ?? unit;
  if (!card || !isTheirs(x.state, card)) return null;
  const s = lesson ? lessonStep(x.state, lesson) : unitStep(x.state, unit as GrammarCard);
  return s.done ? null : { ...s, resume: true, step: typeof c["step"] === "number" ? c["step"] : 0 };
}

export const pathNext = (x: PathInput): PathStep | null => resumed(x) ?? pathList(x).find(s => !s.done) ?? null;

/** how far through one level of the chosen tracks; by default the level of the next step */
export function levelProgress(x: PathInput, at?: Level): { level: Level; total: number; done: number } {
  const level = at ?? pathNext(x)?.level ?? startLevel(x);
  const steps = pathList(x).filter(s => s.level === level);
  return { level, total: steps.length, done: steps.filter(s => s.done).length };
}

/** Pro items a free learner would get in their tracks (a gentle teaser on the home page only) */
export const lockedCount = (x: PathInput): number => [...scopeLessons(x), ...scopeUnits(x)].filter(c => isLocked(c, x.plan)).length;
