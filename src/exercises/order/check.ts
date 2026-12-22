// Pure: the placed words are right when they read as the sentence (case and end punctuation ignored).
// When wrong, every position holding a different word is reported so the View can mark it.
import type { Verdict } from "@schema/result";
import { normalizeAnswer, sameAnswer } from "../_core/normalize";
import { wordsOf, type OrderItem } from "./kind";

export interface OrderCheck {
  verdict: Verdict;
  /** answer-line positions (0-based) whose word is not the right one there */
  wrongAt: number[];
}

/** the tiles in the order of the right sentence (a repeated word uses each of its tiles once) */
export function rightLine(item: OrderItem): number[] {
  const line: number[] = [];
  for (const w of wordsOf(item.en)) line.push(item.tiles.findIndex((t, k) => t === w && !line.includes(k)));
  return line;
}

export function checkOrder(item: OrderItem, placed: string[]): OrderCheck {
  if (sameAnswer(item.en, placed.join(" "))) return { verdict: "right", wrongAt: [] };
  const target = wordsOf(item.en);
  const wrongAt = placed.flatMap((w, k) => (normalizeAnswer(w) === normalizeAnswer(target[k] ?? "") ? [] : [k]));
  // a mismatch the per-word view cannot see (e.g. a missing word): mark everything
  return { verdict: "wrong", wrongAt: wrongAt.length ? wrongAt : placed.map((_w, k) => k) };
}
