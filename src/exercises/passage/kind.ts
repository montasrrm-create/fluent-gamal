// القطعة: one long English passage on a subject where every word can be tapped for its Arabic meaning.
// Content, not an exercise: no items, no checking. Matching and the problem messages live in shared/.
import { z } from "zod";
import { arabic, english } from "@schema/text";
import { defineKind } from "../_core/kind";
import { parseMarkup } from "./shared/markup";
import { GLOSSARY_MAX, passageProblems, TEXT_MAX, TEXT_MIN } from "./shared/problems";

const Entry = z.object({
  en: english(80),
  ar: arabic(120, 1),
  forms: z.array(english(80)).max(12).optional(),
  split: z.boolean().optional(),
  note: arabic(300, 1).optional(),
}).strict();

export const PassageData = z.object({
  title: english(100),
  /** paragraphs split by a blank line; [shown|key] links only where automatic matching cannot see a unit */
  text: english(TEXT_MAX).refine(t => t.length >= TEXT_MIN, `too short (at least ${TEXT_MIN} characters)`),
  /** every word and unit of the text except the built-in function words (shared/dictionary.ts) */
  glossary: z.array(Entry).min(1).max(GLOSSARY_MAX),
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
