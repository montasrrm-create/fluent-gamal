// What one finished item leaves behind in progress: its points, and what review must ask again.
// Every place that plays items (lesson, practice) uses this, so they can never disagree.
import type { SavedMistake } from "@schema/mistake";
import type { ItemResult } from "@schema/result";
import type { AnyKind } from "../_core/kind";
import type { Progress } from "@services/progress/progress";
import { addXP, recordMistake, saveForLater } from "@services/progress/rules";
import { outcome, type Outcome } from "./outcome";

export interface ItemRecord { outcome: Outcome; mistakes: SavedMistake[] }

export function itemRecord(kind: AnyKind, item: unknown, key: string, results: ItemResult[]): ItemRecord | null {
  const o = outcome(results, kind.points);
  if (!o) return null;
  const missed = results.flatMap(r => r.missed ?? []);
  const back = o.kind === "mistake" || o.kind === "later" || missed.length > 0;
  return { outcome: o, mistakes: back ? kind.mistakes?.(item, key, missed) ?? [] : [] };
}

const SFX = { solved: "right", mistake: "wrong", later: "done", done: "done" } as const;
export const soundOf = (r: ItemRecord): "right" | "wrong" | "done" => SFX[r.outcome.kind];

/** where the item was asked: `lesson` = its id, `title` = what review shows as the source */
export interface Source { lesson: string; title: string }

/** save it: points, plus «غلطاتك» / «سبتها لبعدين» under "L:<lesson>:<mistake id>" (the old app's keys) */
export function saveItem(progress: Progress, src: Source, r: ItemRecord, now: number): void {
  const save = r.outcome.kind === "later" ? saveForLater : recordMistake, today = progress.today();
  progress.update(s => {
    const kept = r.mistakes.reduce((st, m) => save(st, `L:${src.lesson}:${m.id}`, { ...m.mistake, src: src.title }, now), s);
    return r.outcome.points > 0 ? addXP(kept, r.outcome.points, today) : kept;
  });
}
