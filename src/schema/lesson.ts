// The lesson document: metadata + vocabulary + an ordered list of steps.
// Step data is validated per type by validateLesson (src/exercises/validate.ts), not here: this file stays type-agnostic
// so a new exercise type never needs a change in it.
import { z } from "zod";
import { Level } from "./level";
import { arabic, english, pair, rich } from "./text";
import { RawStep } from "./step";

export const LessonId = z.string().regex(/^[a-z][a-z0-9]{1,11}-(?:p)?[a-z0-9]+(?:-[a-z0-9]+)*$/, 'like "hp-01", "br-p03" or "llm-p01"');

/** [English, Arabic, example sentence?] */
export const Word = z.tuple([english(40), arabic(80, 1), english(200).optional()]);
export type Word = z.infer<typeof Word>;

export const Lesson = z.object({
  id: LessonId,
  track: z.string().regex(/^[a-z][a-z0-9]{1,11}$/),            // the same track ids the server accepts (2 to 12)
  lvl: Level,
  title: arabic(120),
  titleEn: english(120).optional(),
  minutes: z.number().int().min(1).max(60),
  intro: rich().optional(),
  words: z.array(Word).min(4).max(14),
  gloss: z.array(pair(60, 120)).max(40).optional(),
  /** the grammar unit practised in the middle of the lesson (a short round after the quiz) */
  drill: z.string().regex(/^g-[a-z0-9-]+$/).optional(),
  steps: z.array(RawStep).min(1).max(40),
}).strict();
export type Lesson = z.infer<typeof Lesson>;
