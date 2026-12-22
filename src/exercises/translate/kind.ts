// ترجم: an Arabic sentence; the learner types (or says) it in English, then compares with the lesson's translation.
// No AI (owner's decision, 2026-12-10): any wording with the same meaning counts, so the comparison is a guide.
import { z } from "zod";
import { arabic, english, why } from "@schema/text";
import { defineKind } from "../_core/kind";
import { initials } from "../_core/hints";

const Item = z.object({
  ar: arabic(160),
  en: english(220),
  why: why(),
}).strict();

export const TranslateData = z.object({
  items: z.array(Item).min(1).max(10),
}).strict();
export type TranslateData = z.infer<typeof TranslateData>;

export type TranslateItem = z.infer<typeof Item>;

export default defineKind<TranslateData, TranslateItem>({
  type: "translate",
  name: "ترجم",
  blurb: "اكتب الجملة بالإنجليزي بطريقتك، وقارنها بالترجمة الأصلية",
  icon: "languages",
  role: "exercise",
  practice: { one: "جملة", many: "جمل" },
  schema: TranslateData,
  items: data => data.items,
  itemKey: (_item, i) => String(i),
  hint: item => initials(item.en),
  reveal: item => item.en,
  why: item => item.why,
  points: { firstTry: 15, close: 12, done: 6, wrong: 6 },
  mistakes: (item, key) => [{ id: `t:${key}`, mistake: { t: "order", en: item.en, ar: item.ar, why: item.why } }],
});
