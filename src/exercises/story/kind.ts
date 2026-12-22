// القصة: a short English story read (and heard) at the start of a lesson. Linked terms show their Arabic meaning.
// Content, not an exercise: no items, no checking. The markup rules live in parse.ts.
import { z } from "zod";
import { english, pair } from "@schema/text";
import { defineKind } from "../_core/kind";
import { linkedKeys, markupProblems, parseStory, plainText, termKey } from "./parse";

export const TEXT_MIN = 300;
export const TEXT_MAX = 4000;

const Text = english(TEXT_MAX).refine(t => t.length >= TEXT_MIN, `too short (at least ${TEXT_MIN} characters)`);

export const StoryData = z.object({
  title: english(100),
  /** paragraphs split by a blank line; linked terms are [shown] or [shown|glossary word] */
  text: Text,
  /** [English, Arabic] for every linked term: the lesson words and the extra words shown but not practised */
  glossary: z.array(pair(40, 80)).min(3).max(54),
}).strict().superRefine((d, ctx) => {
  for (const message of markupProblems(d.text)) ctx.addIssue({ code: "custom", path: ["text"], message });
  const linked = linkedKeys(d.text);
  const known = d.glossary.map(([en]) => termKey(en));
  if (linked.length < 3) ctx.addIssue({ code: "custom", path: ["text"], message: "link at least 3 terms as [word] or [shown|word]" });
  for (const k of linked) {
    if (!known.includes(k)) {
      ctx.addIssue({ code: "custom", path: ["text"], message: `"${k}" is linked but not in the glossary (write [shown|glossary word] with the exact glossary English)` });
    }
  }
  known.forEach((k, i) => {
    if (known.indexOf(k) !== i) ctx.addIssue({ code: "custom", path: ["glossary", i, 0], message: `duplicate glossary entry "${k}"` });
    else if (!linked.includes(k)) ctx.addIssue({ code: "custom", path: ["glossary", i, 0], message: `"${k}" is never linked in the story text (link it or remove it)` });
  });
});
export type StoryData = z.infer<typeof StoryData>;

export default defineKind<StoryData>({
  type: "story",
  name: "القصة",
  blurb: "اسمع حكاية قصيرة واقراها، ودوس على أي كلمة ملوّنة تعرف معناها",
  icon: "book-open",
  role: "content",
  practice: { one: "قصة", many: "قصص", then: "quiz" },
  schema: StoryData,
  says: d => [d.title, ...parseStory(d.text).map(plainText)],
});
