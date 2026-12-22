// الكلمات: one word card per item. The learner hears the English word, reveals the Arabic meaning, then says
// honestly whether they already knew it. Phrasal verbs ("give up") count as words.
import { z } from "zod";
import { arabic, english } from "@schema/text";
import { defineKind } from "../_core/kind";

const Word = z.object({
  en: english(40),
  ar: arabic(80, 1),
}).strict();

export const WordsData = z.object({
  items: z.array(Word).min(4).max(14)
    .refine(w => new Set(w.map(x => x.en.toLowerCase())).size === w.length, "every English word must appear only once"),
}).strict();
export type WordsData = z.infer<typeof WordsData>;

export type WordsItem = z.infer<typeof Word>;

export default defineKind<WordsData, WordsItem>({
  type: "words",
  name: "الكلمات",
  blurb: "اسمع الكلمة، وشوف معناها، وقول لنفسك كنت عارفها ولا لأ",
  icon: "book-open",
  role: "exercise",
  schema: WordsData,
  items: data => data.items,
  // the word itself: stays stable if the lesson's word order changes (mistakes, saved-for-later)
  itemKey: item => item.en.toLowerCase(),
  // no mistakes(): the lesson's words all join word review when it ends (services/progress addWords)
  points: { firstTry: 2, wrong: 1 },
});
