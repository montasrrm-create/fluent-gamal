// المهمة: an open task at the end of a lesson; the learner writes (or says) a few sentences in English.
// No AI (owner's decision, 2026-12-10): the feedback counts words and sentences and lists the lesson words used.
import { z } from "zod";
import { english, plain, why } from "@schema/text";
import { defineKind } from "../_core/kind";

export const MissionData = z.object({
  /** the task, in English */
  task: english(2000),
  /** an example or a hint: Arabic, English or both mixed */
  example: plain(2000).optional(),
  /** what makes a good answer to this task; shown after the learner finishes */
  why: why(),
  /** lesson words the learner could try using (as written in the lesson, e.g. "catch up (with)") */
  words: z.array(english(40)).min(1).max(30).optional(),
}).strict();
export type MissionData = z.infer<typeof MissionData>;

/** the whole step is one item */
export type MissionItem = MissionData;

export default defineKind<MissionData, MissionItem>({
  type: "mission",
  name: "المهمة",
  blurb: "اكتب أو اتكلم بالإنجليزي بكلامك، واستخدم كلمات الدرس",
  icon: "target",
  role: "exercise",
  schema: MissionData,
  items: data => [data],
  itemKey: () => "0",
  why: item => item.why,
  points: { firstTry: 20, done: 15 },   // firstTry = used two lesson words or more (check.ts)
});
