// «اتمرّن على نوع واحد»: which types can be practised, and the items a lesson has for one of them. A new type joins
// by declaring `practice` in its kind.ts; nothing here names a type.
import type { Lesson } from "@schema/lesson";
import type { SavedMistake } from "@schema/mistake";
import type { AnyKind } from "../_core/kind";
import { KINDS } from "../kinds.gen";
import { kindOf, playsOf } from "./StepPlayer";
import type { Play } from "./SequencePlayer";

export interface PracticePlay extends Play {
  lesson: { id: string; title: string };
  /** replaces the kind's own saved mistakes (a word practised as a question is still a word) */
  mistakes?: SavedMistake[] | undefined;
}

export const practiceKinds = (): AnyKind[] => (Object.values(KINDS) as unknown as AnyKind[]).filter(k => k.practice);
export const practiceKind = (type: string): AnyKind | undefined => { const k = kindOf(type); return k?.practice ? k : undefined; };

const stepsOf = (lesson: Lesson, type: string) => lesson.steps.filter(s => s.type === type);

/** the content a content type shows (a story), or null */
export const contentOf = (lesson: Lesson, type: string): unknown => stepsOf(lesson, type)[0]?.data ?? null;

/** items with a right answer (an opinion question teaches nothing in a round) */
export function practiceItems(lesson: Lesson, type: string): PracticePlay[] {
  const kind = kindOf(type), from = { id: lesson.id, title: lesson.title };
  if (!kind || kind.role === "content") return [];
  return stepsOf(lesson, type).flatMap(step => {
    const as = kind.practice?.as?.(step.data), other = as && kindOf(as.type);
    if (as && other) return playsOf(other, as.data).map((p, i) => ({ ...p, lesson: from, mistakes: as.mistakes.slice(i, i + 1) }));
    return playsOf(kind, step.data).filter(p => p.kind.mistakes?.(p.item, p.key, []).length).map(p => ({ ...p, lesson: from }));
  });
}

/** items per practice type (content types count as one) */
export function practiceCounts(lesson: Lesson): Record<string, number> {
  const all = practiceKinds().map(k => [k.type, k.role === "content" ? stepsOf(lesson, k.type).length : practiceItems(lesson, k.type).length] as const);
  return Object.fromEntries(all.filter(([, n]) => n > 0));
}
