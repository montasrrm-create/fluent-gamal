// قول ورايا: the learner hears an English sentence (normal or slow), then says it into the mic and gets a score.
import { z } from "zod";
import { arabic, english } from "@schema/text";
import { defineKind } from "../_core/kind";

const Item = z.object({
  en: english(160),
  /** optional Egyptian Arabic meaning, shown under the sentence */
  ar: arabic(200, 1).optional(),
}).strict();

export const ShadowData = z.object({
  items: z.array(Item).min(1).max(10)
    .refine(s => new Set(s.map(x => x.en.toLowerCase())).size === s.length, "every sentence must appear only once"),
}).strict();
export type ShadowData = z.infer<typeof ShadowData>;

export type ShadowItem = z.infer<typeof Item>;

export default defineKind<ShadowData, ShadowItem>({
  type: "shadow",
  name: "قول ورايا",
  blurb: "اسمع الجملة وقولها بصوتك",
  icon: "mic-vocal",
  role: "exercise",
  schema: ShadowData,
  items: data => data.items,
  // the sentence itself: stays stable if the lesson's order changes (mistakes, saved-for-later)
  itemKey: item => item.en.toLowerCase(),
  points: { firstTry: 15, retry: 15 },
  mistakes: item => [{ id: `s:${item.en.toLowerCase()}`, mistake: { t: "say", en: item.en } }],
});
