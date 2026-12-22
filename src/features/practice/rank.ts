// Which lessons a practice round takes its items from: done ones first (familiar words), then the learner's level, the
// next one up, easier ones, the rest. Explicit (+18) lessons only for a learner who chose the track and confirmed.
import type { Catalog, LessonCard } from "@schema/catalog";
import { LEVELS, type Level } from "@schema/level";
import { shuffle, type Rnd } from "@exercises/_core/random";
import { isLocked } from "@services/content/plan";
import { interestsOf, startLevel, type PathInput } from "@services/path/path";
import { profileOf } from "@services/progress/profile";

const allowed = (x: PathInput, c: Catalog) => (l: LessonCard) =>
  !isLocked(l, x.plan) && (!c.tracks.some(t => t.id === l.track && t.explicit) || (profileOf(x.state).adult && interestsOf(x).includes(l.track)));

export const practiceLessons = (x: PathInput): LessonCard[] => x.catalog.lessons.filter(allowed(x, x.catalog));

export function rankLessons(x: PathInput, rnd: Rnd = Math.random): LessonCard[] {
  const want = LEVELS.indexOf(startLevel(x));
  const rank = (l: LessonCard) => {
    const up = LEVELS.indexOf(l.lvl as Level) - want;
    return x.state.done[l.id] ? 0 : up === 0 ? 1 : up === 1 ? 2 : up < 0 ? 3 : 4;
  };
  return shuffle(practiceLessons(x), rnd).map(l => ({ l, r: rank(l) })).sort((a, b) => a.r - b.r).map(o => o.l);
}

/** items of one type across every lesson; `known` = counts of uploaded lessons this device has opened */
export function countItems(x: PathInput, known: Record<string, Record<string, number>>): Record<string, number> {
  const total: Record<string, number> = {};
  for (const l of practiceLessons(x)) {
    for (const [type, n] of Object.entries(l.counts ?? known[l.id] ?? {})) total[type] = (total[type] ?? 0) + n;
  }
  return total;
}
