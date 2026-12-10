// CEFR levels the app teaches. Content is picked by level after the placement test.
import { z } from "zod";

export const LEVELS = ["A1", "A2", "B1", "B2"] as const;
export const Level = z.enum(LEVELS);
export type Level = z.infer<typeof Level>;
