// اختار الصح: a question with 2–5 options; one is right, or (answer null) it is an opinion question with no wrong pick.
import { z } from "zod";
import { plain, why } from "@schema/text";
import { defineKind } from "../_core/kind";

const Item = z.object({
  /** the question, English or Arabic */
  q: plain(220),
  options: z.array(plain(120)).min(2).max(5)
    .refine(o => new Set(o).size === o.length, "options must be different from each other"),
  /** 0-based index of the right option, or null for an opinion question (every option is fine) */
  answer: z.number().int().min(0).nullable(),
  /** explanation shown after answering (rich Arabic HTML) */
  why: why(),
}).strict().refine(i => i.answer === null || i.answer < i.options.length,
  { message: "must be the index of one of the options (0-based), or null for an opinion question", path: ["answer"] });

export const QuizData = z.object({
  items: z.array(Item).min(1).max(8),
}).strict();
export type QuizData = z.infer<typeof QuizData>;

export type QuizItem = z.infer<typeof Item>;

export default defineKind<QuizData, QuizItem>({
  type: "quiz",
  name: "اختار الصح",
  blurb: "سؤال وكام اختيار، اختار الإجابة الصح وشوف الشرح",
  icon: "circle-help",
  role: "exercise",
  practice: { one: "سؤال", many: "أسئلة" },
  schema: QuizData,
  items: data => data.items,
  reveal: item => (item.answer === null ? null : item.options[item.answer] ?? null),
  revealInPlace: true,
  itemKey: (_item, i) => String(i),
  why: item => item.why,
  mistakes: (item, key) => (item.answer === null ? [] : [{
    id: `q:${key}`,
    mistake: { t: "mcq", ar: "اختار الصح", q: item.q, opts: [...item.options], a: item.options[item.answer] ?? "", why: item.why },
  }]),
});
