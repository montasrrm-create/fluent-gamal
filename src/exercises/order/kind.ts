// رتّب الجملة: the learner reads the Arabic and rebuilds the English sentence by tapping its shuffled word tiles.
import { z } from "zod";
import { arabic, english, why } from "@schema/text";
import { defineKind } from "../_core/kind";
import { seedOf, shuffleWords } from "./shuffle";

/** the words of a sentence: split on single spaces (the tiles) */
export const wordsOf = (en: string): string[] => en.split(" ");

const Sentence = z.object({
  en: english(120)
    .refine(t => !/\s{2,}|[\t\n]/.test(t), "words must be separated by single spaces")
    .refine(t => wordsOf(t).length >= 3 && wordsOf(t).length <= 14, "needs 3 to 14 words"),
  ar: arabic(200),
  why: why(),
}).strict();

export const OrderData = z.object({
  items: z.array(Sentence).min(1).max(6),
}).strict();
export type OrderData = z.infer<typeof OrderData>;

export interface OrderItem {
  en: string;
  ar: string;
  why?: string | undefined;
  /** the words in the order they start in (shuffled, never already right) */
  tiles: string[];
}

/** one item; the shuffle is seeded from the sentence and its index, so it is the same on every visit */
export const toItem = (s: { en: string; ar: string; why?: string | undefined }, index: number): OrderItem =>
  ({ en: s.en, ar: s.ar, why: s.why, tiles: shuffleWords(wordsOf(s.en), seedOf(s.en) + index) });

export default defineKind<OrderData, OrderItem>({
  type: "order",
  name: "رتّب الجملة",
  blurb: "رتّب الكلمات عشان تكوّن الجملة",
  icon: "list-ordered",
  role: "exercise",
  practice: { one: "جملة", many: "جمل" },
  schema: OrderData,
  items: data => data.items.map(toItem),
  itemKey: (_item, i) => String(i),
  hint: item => item.en.split(" ")[0] + " …",
  reveal: item => item.en,
  revealInPlace: true,
  why: item => item.why,
  points: { firstTry: 15 },
  mistakes: (item, key) => [{ id: `o:${key}`, mistake: { t: "order", en: item.en, ar: item.ar, why: item.why } }],
});
