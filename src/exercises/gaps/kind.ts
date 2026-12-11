// كمّل الجملة: a sentence with one gap; the learner picks the missing word from the answers of the whole step.
import { z } from "zod";
import { english } from "@schema/text";
import { defineKind } from "../_core/kind";

const Gap = z.object({
  text: english(220).refine(t => t.split("___").length === 2, 'must contain exactly one "___" (three underscores)'),
  answer: english(40).refine(a => !a.includes("_"), 'the answer must not contain "_"'),
}).strict();

export const GapsData = z.object({
  items: z.array(Gap).min(3).max(10)
    .refine(g => new Set(g.map(x => x.answer)).size >= 2, "needs at least 2 different answers (all answers are the choices)"),
}).strict();
export type GapsData = z.infer<typeof GapsData>;

export interface GapItem { before: string; after: string; answer: string; choices: string[] }

export default defineKind<GapsData, GapItem>({
  type: "gaps",
  name: "كمّل الجملة",
  blurb: "اختار الكلمة اللي ناقصة من الجملة",
  icon: "pencil-line",
  role: "exercise",
  schema: GapsData,
  items: data => {
    const choices = [...new Set(data.items.map(g => g.answer))];
    return data.items.map(g => {
      const [before = "", after = ""] = g.text.split("___");
      return { before, after, answer: g.answer, choices };
    });
  },
  itemKey: (_item, i) => String(i),
  reveal: item => item.before + item.answer + item.after,
});
