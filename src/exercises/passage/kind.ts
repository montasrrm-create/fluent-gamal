// القطعة: one long English passage on a subject where every word can be tapped for its Arabic meaning.
// Content, not an exercise: no items, no checking. Matching and the problem messages live in shared/.
import { z } from "zod";
import { arabic, english } from "@schema/text";
import { defineKind } from "../_core/kind";
import { parseMarkup } from "./shared/markup";
import { GLOSSARY_MAX, passageProblems, SENTENCES_MAX, TEXT_MAX, TEXT_MIN } from "./shared/problems";

const Entry = z.object({
  en: english(80),
  ar: arabic(120, 1),
  forms: z.array(english(80)).max(12).optional(),
  split: z.boolean().optional(),
  note: arabic(300, 1).optional(),
  /** an expression worth learning: coloured in an article */
  mark: z.boolean().optional(),
  /** the piece of the text where this meaning holds, for a word that means two things in it */
  in: english(200).optional(),
}).strict();

/** a sentence that means something only as a whole */
const Whole = z.object({ en: english(400), ar: arabic(600, 1), note: arabic(300, 1).optional() }).strict();

/** every word and unit of a text, and its sentences that are one unit; also used by articles (_article) */
export const Glossary = z.array(Entry).min(1).max(GLOSSARY_MAX);
export const Sentences = z.array(Whole).max(SENTENCES_MAX);

export const PassageData = z.object({
  title: english(100),
  /** paragraphs split by a blank line; [shown|key] links only where automatic matching cannot see a unit */
  text: english(TEXT_MAX).refine(t => t.length >= TEXT_MIN, `too short (at least ${TEXT_MIN} characters)`),
  /** every word and unit of the text except the built-in function words (shared/dictionary.ts) */
  glossary: Glossary,
  sentences: Sentences.optional(),
}).strict().superRefine((d, ctx) => {
  for (const p of passageProblems(d)) ctx.addIssue({ code: "custom", path: p.path, message: p.message });
});
export type PassageData = z.infer<typeof PassageData>;

export default defineKind<PassageData>({
  type: "passage",
  name: "القطعة",
  blurb: "قطعة إنجليزي طويلة: دوس على أي كلمة تعرف معناها، والتعبير كله بيظهر مع بعضه",
  icon: "book-open",
  role: "content",
  practice: { one: "قطعة", many: "قطع", then: "quiz" },
  schema: PassageData,
  says: d => [d.title, ...d.text.split(/\n\s*\n/).map(p => parseMarkup(p.trim()).text)],
});
