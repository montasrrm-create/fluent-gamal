// A grammar unit: one rule and the sentences the app turns into 7 question formats (exercises/_drill).
import { z } from "zod";
import { Level } from "./level";
import { arabic, english, rich, why } from "./text";
import { GRAMMAR_ID, TRACK_ID } from "./shared/ids";

/** "She {has lived} here since 2019.": the answer is inside the braces; "—" as an answer means "no word here" */
const sentence = z.string().max(240).regex(/^[^{}]*\{[^{}]+\}[^{}]*$/, "must contain exactly one {answer} in curly braces");

export const DrillItem = z.object({
  sentence,
  wrong: z.array(z.string().min(1).max(80)).min(1).max(5),
  ar: z.string().max(240),
  why: why(),
}).strict();
export type DrillItem = z.infer<typeof DrillItem>;

export const GrammarUnit = z.object({
  id: z.string().regex(GRAMMAR_ID, 'like "g-pres" or "g-p-mixed-cond"'),
  track: z.string().regex(TRACK_ID),
  lvl: Level,
  title: arabic(120),
  titleEn: english(100),
  hook: rich().optional(),
  rule: rich(),
  examples: z.array(english(200)).max(8),
  items: z.array(DrillItem).min(4).max(60),
}).strict();
export type GrammarUnit = z.infer<typeof GrammarUnit>;
