// Which lessons a practice round takes its items from: done ones first (familiar words), then the starting level, the
// next one up, easier ones, the rest. Only the learner's scope (services/path/scope.ts).
import type { LessonCard } from "@schema/catalog";
import { LEVELS, type Level } from "@schema/level";
import { shuffle, type Rnd } from "@exercises/_core/random";
import { startLevel, type PathInput } from "@services/path/path";
import { practiceLessons } from "@services/path/scope";
import { practiceOf } from "@services/progress/practice";

type Counts = Record<string, Record<string, number>>;

export function rankLessons(x: PathInput, rnd: Rnd = Math.random): LessonCard[] {
  const want = LEVELS.indexOf(startLevel(x));
  const rank = (l: LessonCard) => {
    const up = LEVELS.indexOf(l.lvl as Level) - want;
    return x.state.done[l.id] ? 0 : up === 0 ? 1 : up === 1 ? 2 : up < 0 ? 3 : 4;
  };
  return shuffle(practiceLessons(x), rnd).map(l => ({ l, r: rank(l) })).sort((a, b) => a.r - b.r).map(o => o.l);
}

/** items of one type across the learner's lessons; `known` = counts of uploaded lessons this device has opened */
export function countItems(x: PathInput, known: Counts): Record<string, number> {
  const total: Record<string, number> = {};
  for (const l of practiceLessons(x)) {
    for (const [type, n] of Object.entries(l.counts ?? known[l.id] ?? {})) total[type] = (total[type] ?? 0) + n;
  }
  return total;
}

/** how many of them this cycle has been through: ids of lessons that left the scope, or lost items, do not count */
export function seenCounts(x: PathInput, known: Counts): Record<string, number> {
  const cards = new Map(practiceLessons(x).map(l => [l.id, l.counts ?? known[l.id]]));
  const inScope = (type: string) => (id: string) => {
    const cut = id.lastIndexOf(":"), lesson = id.slice(0, cut);
    return cards.has(lesson) && Number(id.slice(cut + 1)) < (cards.get(lesson)?.[type] ?? Infinity);
  };
  return Object.fromEntries(Object.keys(x.state.prac ?? {}).map(type => [type, (practiceOf(x.state, type).s ?? []).filter(inScope(type)).length]));
}
