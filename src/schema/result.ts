// What an exercise reports when the learner answers one item. Shared by every exercise type, the lesson runner,
// practice mode, review and progress (XP, mistakes, "saved for later").
import { z } from "zod";

export const Verdict = z.enum(["right", "close", "wrong", "skipped", "unknown", "done"]);
export type Verdict = z.infer<typeof Verdict>;

export const ItemResult = z.object({
  verdict: Verdict,
  tries: z.number().int().min(1),
  /** answered wrong with no second try (the right answer is shown): the item is over */
  final: z.boolean().optional(),
  /** parts of the item that went wrong on the way (match: the English words), saved even when the item is solved */
  missed: z.array(z.string()).optional(),
  score: z.number().min(0).max(100).optional(),   // for graded answers (speech, translation compare)
});
export type ItemResult = z.infer<typeof ItemResult>;
