// The list of everything to learn: tracks and lesson cards (no lesson bodies). Built-in lessons come from
// public/content/catalog.json (tools/convert-lessons.mjs); uploaded ones from /api/content/catalog.
import { z } from "zod";
import { Level } from "./level";

export const Track = z.looseObject({ id: z.string(), name: z.string(), desc: z.string().optional(), emoji: z.string().optional(), color: z.string().optional() });
export type Track = z.infer<typeof Track>;

export const LessonCard = z.object({
  id: z.string(),
  track: z.string(),
  lvl: Level,
  title: z.string(),
  minutes: z.number(),
  /** "free" (built-in) | "pro" (uploaded, needs the Pro plan) */
  tier: z.enum(["free", "pro"]).default("free"),
  /** where the body comes from */
  source: z.enum(["built-in", "uploaded"]).default("built-in"),
});
export type LessonCard = z.infer<typeof LessonCard>;

export const Catalog = z.object({ tracks: z.array(Track), lessons: z.array(LessonCard) });
export type Catalog = z.infer<typeof Catalog>;
