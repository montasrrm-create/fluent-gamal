// What one finished item leaves behind in progress: its points, and what review must ask again.
// Every place that plays items (lesson, practice) uses this, so they can never disagree.
import type { SavedMistake } from "@schema/mistake";
import type { ItemResult } from "@schema/result";
import type { AnyKind } from "../_core/kind";
import { outcome, type Outcome } from "./outcome";

export interface ItemRecord { outcome: Outcome; mistakes: SavedMistake[] }

export function itemRecord(kind: AnyKind, item: unknown, key: string, results: ItemResult[]): ItemRecord | null {
  const o = outcome(results, kind.points);
  if (!o) return null;
  const missed = results.flatMap(r => r.missed ?? []);
  const back = o.kind === "mistake" || o.kind === "later" || missed.length > 0;
  return { outcome: o, mistakes: back ? kind.mistakes?.(item, key, missed) ?? [] : [] };
}
