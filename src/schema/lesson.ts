// The lesson document: metadata + vocabulary + an ordered list of steps.
// Step data is validated per type by validateLesson (src/exercises/validate.ts), not here: this file stays type-agnostic
// so a new exercise type never needs a change in it.
import { z } from "zod";
import { Level } from "./level";
import { arabic, english, pair, rich } from "./text";
import { RawStep } from "./step";

export const LessonId = z.string().regex(/^[a-z]{2}-(?:p)?[a-z0-9]+(?:-[a-z0-9]+)*$/, 'like "hp-01" or "br-p03"');

export const Word = pair(40, 80);
export type Word = z.infer<typeof Word>;

export const Lesson = z.object({
  id: LessonId,
  track: z.string().regex(/^[a-z]{2}$/),
  lvl: Level,
  title: arabic(120),
  titleEn: english(120).optional(),
  minutes: z.number().int().min(1).max(60),
  intro: rich(400).optional(),
  words: z.array(Word).min(4).max(14),
  gloss: z.array(Word).max(40).optional(),
  steps: z.array(RawStep).min(1).max(40),
}).strict();
export type Lesson = z.infer<typeof Lesson>;
