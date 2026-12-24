// قول ورايا: the learner hears an English sentence (normal or slow), then says it into the mic and gets a score.
import { z } from "zod";
import { arabic, english, why } from "@schema/text";
import { defineKind } from "../_core/kind";

const Item = z.object({
  en: english(160),
  /** optional Egyptian Arabic meaning, shown under the sentence */
  ar: arabic(200, 1).optional(),
  /** how the sentence really sounds */
  why: why(),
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
  practice: { one: "جملة", many: "جمل" },
  schema: ShadowData,
  items: data => data.items,
  itemKey: (_item, i) => String(i),
  points: { firstTry: 15, retry: 15 },
  says: data => data.items.map(i => i.en),
  why: item => item.why,
  mistakes: (item, key) => [{ id: `s:${key}`, mistake: { t: "say", en: item.en, why: item.why } }],
});
