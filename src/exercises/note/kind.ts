// الفكرة: the grammar idea of a lesson, an Arabic explanation (rich HTML) plus English examples the learner can hear.
// Content, not an exercise: no items, no checking.
import { z } from "zod";
import { arabic, english, rich } from "@schema/text";
import { defineKind } from "../_core/kind";

export const NoteData = z.object({
  /** Arabic, may hold English words: "make ولا do ولا take؟" */
  title: arabic(60),
  /** the explanation: whitelisted HTML, English pieces in class="en" */
  html: rich(1000),
  /** English example sentences, each with a speak button */
  examples: z.array(english(140)).min(1).max(6).optional(),
}).strict();
export type NoteData = z.infer<typeof NoteData>;

export default defineKind<NoteData>({
  type: "note",
  name: "الفكرة",
  blurb: "اقرا فكرة الجرامر بتاعة الدرس، واسمع الأمثلة بالإنجليزي",
  icon: "lightbulb",
  role: "content",
  schema: NoteData,
});
