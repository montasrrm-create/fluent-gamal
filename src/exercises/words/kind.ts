// الكلمات: one word card per item. The learner hears the English word, reveals the Arabic meaning, then says
// honestly whether they already knew it. Phrasal verbs ("give up") count as words.
import { z } from "zod";
import type { SavedMistake } from "@schema/mistake";
import { arabic, english } from "@schema/text";
import { defineKind } from "../_core/kind";
import { escapeText } from "../_core/normalize";
import { fourOptions } from "../_core/options";

const Word = z.object({
  en: english(40),
  ar: arabic(80, 1),
  /** an example sentence, heard on tap */
  ex: english(200).optional(),
}).strict();

export const WordsData = z.object({
  items: z.array(Word).min(4).max(14)
    .refine(w => new Set(w.map(x => x.en.toLowerCase())).size === w.length, "every English word must appear only once"),
}).strict();
export type WordsData = z.infer<typeof WordsData>;

export type WordsItem = z.infer<typeof Word>;

/** practice: the word, choose its meaning from four */
function chooseMeaning({ items }: WordsData) {
  const quiz = items.map(w => {
    const options = fourOptions(w.ar, [...new Set(items.map(x => x.ar))]);
    return { q: w.en, options, answer: options.indexOf(w.ar), why: `<b>${escapeText(w.en)}</b> = ${escapeText(w.ar)}` };
  });
  const mistakes = quiz.map((q): SavedMistake => ({ id: `w:${q.q}`, mistake: { t: "mcq", ar: "معناها إيه؟", q: q.q, opts: q.options, a: q.options[q.answer] ?? "", say: q.q, why: q.why } }));
  return { type: "quiz", data: { items: quiz }, mistakes };
}

export default defineKind<WordsData, WordsItem>({
  type: "words",
  name: "الكلمات",
  blurb: "اسمع الكلمة، وشوف معناها، وقول لنفسك كنت عارفها ولا لأ",
  icon: "layers",
  role: "exercise",
  practice: { one: "كلمة", many: "كلمات", as: chooseMeaning },
  schema: WordsData,
  items: data => data.items,
  giveUp: "مش عارف",
  reveal: item => `${item.en} = ${item.ar}`,
  // the word itself: stays stable if the lesson's word order changes (mistakes, saved-for-later)
  itemKey: item => item.en.toLowerCase(),
  // no mistakes(): the lesson's words all join word review when it ends (services/progress addWords)
  points: { firstTry: 2, wrong: 1 },
});
