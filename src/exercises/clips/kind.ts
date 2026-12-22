// من الأصل: the real moment from the official video, played here from its second (never written out), then explained.
import { z } from "zod";
import { arabic, pair, rich } from "@schema/text";
import { defineKind } from "../_core/kind";

const second = z.number().int().min(0).max(36000);

const Clip = z.object({
  title: arabic(120),
  /** YouTube video id */
  yt: z.string().regex(/^[A-Za-z0-9_-]{6,20}$/, "must be a YouTube video id"),
  start: second,
  end: second,
  html: rich(6000),
  terms: z.array(pair(60, 120)).max(8).optional(),
}).strict().refine(c => c.end > c.start, "end must be after start");
export type Clip = z.infer<typeof Clip>;

export const Clips = z.object({ items: z.array(Clip).min(1).max(8) }).strict();
export type ClipsData = z.infer<typeof Clips>;

/** 75 → "1:15" */
export const timeLabel = (s: number): string => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

export const embedUrl = (c: Clip): string =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.yt)}?start=${c.start}&end=${c.end}&autoplay=1&rel=0&playsinline=1&modestbranding=1`;

export default defineKind({
  type: "clips",
  name: "من الأصل",
  blurb: "لقطات قصيرة من الفيديو الرسمي مع شرحها",
  icon: "play",
  role: "content",
  schema: Clips,
});
