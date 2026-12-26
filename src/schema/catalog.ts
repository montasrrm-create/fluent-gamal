// The list of everything to learn: tracks, lesson cards and grammar cards (no bodies). Built-in ones come from
// public/content/catalog.json (tools/convert-lessons.mjs); uploaded ones from /api/content/catalog.
import { z } from "zod";
import { Level } from "./level";

export const Track = z.looseObject({
  id: z.string(), name: z.string(), desc: z.string().optional(), color: z.string().optional(),
  /** a lucide icon name; missing or unknown = book-open */
  icon: z.string().optional(),
  /** the Bit Skill earned by finishing the track, in English (profile and certificate); docs/decisions/0010 */
  skill: z.string().optional(),
  /** real swearing (+18): only an explicit choice adds it to the path, and its first lesson asks for the age */
  explicit: z.boolean().optional(),
});
export type Track = z.infer<typeof Track>;

const Card = z.object({
  id: z.string(),
  track: z.string(),
  lvl: Level,
  title: z.string(),
  /** "free" (built-in) | "pro" (uploaded, needs the Pro plan) */
  tier: z.enum(["free", "pro"]).default("free"),
  /** where the body comes from */
  source: z.enum(["built-in", "uploaded"]).default("built-in"),
});

export const LessonCard = Card.extend({
  minutes: z.number(),
  /** how many items of each practice type it has (unknown for an uploaded lesson nobody opened on this device) */
  counts: z.record(z.string(), z.number()).optional(),
});
export type LessonCard = z.infer<typeof LessonCard>;

export const GrammarCard = Card.extend({
  titleEn: z.string().default(""),
  /** how many sentences it has (stars = the share of them that is known); unknown for uploaded units */
  items: z.number().optional(),
});
export type GrammarCard = z.infer<typeof GrammarCard>;

/** an article to read (exercises/_article): always uploaded */
export const ArticleCard = Card.extend({ minutes: z.number() });
export type ArticleCard = z.infer<typeof ArticleCard>;

/** a practical task (exercises/_lab): always uploaded */
export const LabCard = Card.extend({ minutes: z.number() });
export type LabCard = z.infer<typeof LabCard>;

/** lessons are listed in the recommended order */
export const Catalog = z.object({
  tracks: z.array(Track), lessons: z.array(LessonCard), grammar: z.array(GrammarCard).default([]), articles: z.array(ArticleCard).default([]),
  labs: z.array(LabCard).default([]),
});
export type Catalog = z.infer<typeof Catalog>;
