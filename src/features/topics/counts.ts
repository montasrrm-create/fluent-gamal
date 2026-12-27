// The line under a track in «كل المواضيع»: it counts what is really in the track (a grammar track counts its rules), and it
// never says «0 من 0». What the plan opens is counted as «done من total»; what only Pro opens is named apart, so one free
// article never hides the lessons and rules behind it. Pure.
import { isLocked, type Plan } from "@services/content/plan";
import type { ItemKind, TrackItem } from "@services/progress/trackItems";
import { countedNoun } from "@ui/text/count";

const WORDS: [ItemKind, string, string][] = [["lesson", "درس", "دروس"], ["grammar", "قاعدة", "قواعد"], ["article", "مقالة", "مقالات"], ["lab", "تطبيق", "تطبيقات"]];

export interface TrackCounts {
  /** «2 من 6 دروس»، «0 من 7 قواعد»: the open things, a phrase per kind; empty when the plan opens none */
  open: string[];
  /** «5 دروس»، «37 قاعدة»: what Pro would open; empty when nothing is locked */
  locked: string[];
  /** the share done of what the plan opens, 0 to 1 */
  ratio: number;
}

const perKind = (items: TrackItem[], text: (of: TrackItem[], total: string) => string): string[] =>
  WORDS.flatMap(([kind, one, many]) => {
    const of = items.filter(i => i.kind === kind);
    return of.length ? [text(of, countedNoun(of.length, one, many))] : [];
  });

export function trackCounts(all: TrackItem[], plan: Plan): TrackCounts {
  const mine = all.filter(i => !isLocked(i, plan));
  return {
    open: perKind(mine, (of, total) => `${of.filter(i => i.done).length} من ${total}`),
    locked: perKind(all.filter(i => isLocked(i, plan)), (_of, total) => total),
    ratio: mine.length ? mine.filter(i => i.done).length / mine.length : 0,
  };
}
