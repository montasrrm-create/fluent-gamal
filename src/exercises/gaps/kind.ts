// كمّل الجملة: a sentence with one gap; the learner picks the missing word from the answers of the whole step.
import { z } from "zod";
import { english, why } from "@schema/text";
import { defineKind } from "../_core/kind";
import { sameAnswer } from "../_core/normalize";
import { fourOptions } from "../_core/options";

const Gap = z.object({
  text: english(220).refine(t => t.split("___").length === 2, 'must contain exactly one "___" (three underscores)'),
  answer: english(40).refine(a => !a.includes("_"), 'the answer must not contain "_"'),
  why: why(),
}).strict();

export const GapsData = z.object({
  items: z.array(Gap).min(3).max(10)
    .refine(g => new Set(g.map(x => x.answer)).size >= 2, "needs at least 2 different answers (all answers are the choices)"),
}).strict();
export type GapsData = z.infer<typeof GapsData>;

export interface GapItem { before: string; after: string; answer: string; choices: string[]; why?: string | undefined }

const startsSentence = (before: string): boolean => /(?:^|[.!?]["”']?)\s*$/.test(before);
const upper = (s: string) => s.charAt(0).toUpperCase() + s.slice(1), lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** an answer written for the start of a sentence ("Make sure") is offered like the others elsewhere, and the other way
 *  round. One capitalised word stays: it may be a name */
function choicesFor(answer: string, before: string, all: string[]): string[] {
  const fit = startsSentence(before) ? upper : (c: string) => (/^[A-Z][a-z]+(?: [a-z]+)+$/.test(c) ? lower(c) : c);
  return all.map(c => (c === answer ? c : fit(c)))
    .filter((c, i, list) => c === answer || (!sameAnswer(c, answer) && list.findIndex(x => sameAnswer(x, c)) === i));
}

const sentence = (item: GapItem) => item.before + item.answer + item.after;

export default defineKind<GapsData, GapItem>({
  type: "gaps",
  name: "كمّل الجملة",
  blurb: "اختار الكلمة اللي ناقصة من الجملة",
  icon: "pencil-line",
  role: "exercise",
  practice: { one: "جملة", many: "جمل" },
  schema: GapsData,
  items: data => {
    const choices = [...new Set(data.items.map(g => g.answer))];
    return data.items.map(g => {
      const [before = "", after = ""] = g.text.split("___");
      return { before, after, answer: g.answer, choices: choicesFor(g.answer, before, choices), why: g.why };
    });
  },
  itemKey: (_item, i) => String(i),
  reveal: sentence,
  revealInPlace: true,
  why: item => item.why,
  points: { retry: 3 },
  mistakes: (item, key) => [{
    id: `g:${key}`,
    mistake: { t: "mcq", ar: "كمّل الجملة", q: `${item.before}___${item.after}`, opts: fourOptions(item.answer, item.choices), a: item.answer, say: sentence(item), why: item.why },
  }],
});
