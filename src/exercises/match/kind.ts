// وصّل: the learner matches the lesson's English words to their meanings, two columns on one board.
// The whole board is ONE item: it settles when every pair is matched (see check.ts for the verdict).
import { z } from "zod";
import { english, plain, why } from "@schema/text";
import { defineKind } from "../_core/kind";
import { fourOptions } from "../_core/options";
import { wordWhy } from "../_core/wordWhy";
import { columnOrders, seedOf } from "./shuffle";

/** [English word, meaning, why?]. The meaning is usually Arabic; a few old lessons explain slang in plain English
 * ("lemme" → "let me"), so it is plain text and shown with dir="auto". */
const Pair = z.tuple([english(40), plain(80), why()])
  .refine(([en, ar]) => en.toLowerCase() !== ar.toLowerCase(), "the meaning must differ from the word");

const lower = (s: string) => s.toLowerCase();

export const MatchData = z.object({
  pairs: z.array(Pair).min(4).max(8)
    .refine(p => new Set(p.map(x => lower(x[0]))).size === p.length, "every English word must appear only once")
    .refine(p => new Set(p.map(x => lower(x[1]))).size === p.length, "every meaning must appear only once"),
}).strict();
export type MatchData = z.infer<typeof MatchData>;

export type MatchPair = [en: string, ar: string, why?: string | undefined];
export interface MatchItem {
  /** [English, meaning, why?], in the lesson's order; a pair's index is its identity */
  pairs: MatchPair[];
  /** pair indices, top to bottom, of the English column */
  left: number[];
  /** pair indices, top to bottom, of the meanings column */
  right: number[];
}

/** the board; shuffled with a seed from its words, so it is the same on every visit */
export function toItem(data: MatchData): MatchItem {
  const pairs = data.pairs.map(([en, ar, reason]): MatchPair => (reason ? [en, ar, reason] : [en, ar]));
  return { pairs, ...columnOrders(pairs.length, seedOf(pairs.map(p => p[0]).join("|"))) };
}

export default defineKind<MatchData, MatchItem>({
  type: "match",
  name: "وصّل",
  blurb: "وصّل كل كلمة بمعناها",
  icon: "arrow-left-right",
  role: "exercise",
  schema: MatchData,
  items: data => [toItem(data)],
  itemKey: () => "board",
  points: { firstTry: 30, close: 30, done: 30 },   // 5 for each of the 6 pairs, however it went
  // after mistakes only the words that were matched wrongly are explained; after a clean board, all of them
  why: (item, missed = []) => {
    const explained = item.pairs.filter(p => p[2]), slipped = explained.filter(p => missed.includes(p[0]));
    return (slipped.length ? slipped : explained).map(p => wordWhy(...p)).join("") || undefined;
  },
  // every word tapped with the wrong meaning comes back as "what does it mean?"
  mistakes: (item, _key, missed) => item.pairs.filter(([en]) => missed.includes(en)).map(([en, ar, reason]) => ({
    id: `w:${en}`,
    mistake: { t: "mcq", ar: "معناها إيه؟", q: en, say: en, a: ar, opts: fourOptions(ar, item.pairs.map(p => p[1])), why: wordWhy(en, ar, reason) },
  })),
  reveal: item => item.pairs.map(([en, ar]) => `${en} = ${ar}`).join("\n"),
  revealInPlace: true,
});
