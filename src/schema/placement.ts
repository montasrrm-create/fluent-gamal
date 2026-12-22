// The placement test bank (public/content/placement.json): ~15 questions per level, picked adaptively.
import { z } from "zod";
import { Level } from "./level";

export const PlacementItem = z.object({
  id: z.string(),
  level: Level,
  skill: z.enum(["grammar", "vocab", "reading", "listening"]),
  prompt: z.object({ ar: z.string(), en: z.string() }),
  /** reading: the passage */
  text: z.string().optional(),
  /** listening: the sentence to say (never shown before the answer) */
  say: z.string().optional(),
  options: z.array(z.string()).length(4),
  answer: z.number().int().min(0).max(3),
  explain: z.string(),
});
export type PlacementItem = z.infer<typeof PlacementItem>;
export const PlacementBank = z.array(PlacementItem).min(1);
