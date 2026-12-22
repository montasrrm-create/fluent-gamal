// المهارة: what the story teaches beyond English (character analysis, business sense, persuasion…), an Arabic
// explanation (rich HTML) plus a small glossary of the skill's English terms. Content, not an exercise.
import { z } from "zod";
import { arabic, pair, rich } from "@schema/text";
import { defineKind } from "../_core/kind";

export const SkillData = z.object({
  /** the skill's short name, Arabic (may hold English): "حسبة الفلوس: الـ runway" */
  name: arabic(40),
  /** the step's headline */
  title: arabic(90),
  /** the explanation: whitelisted HTML, English pieces in class="en" */
  html: rich(1600),
  /** [English term, Arabic meaning], shown as a glossary; tapping a term reads it */
  terms: z.array(pair(50, 80)).min(1).max(8).optional(),
}).strict();
export type SkillData = z.infer<typeof SkillData>;

export default defineKind<SkillData>({
  type: "skill",
  name: "المهارة",
  blurb: "مهارة بتتعلمها من القصة غير الإنجليزي، ومصطلحاتها بالإنجليزي",
  icon: "sparkles",
  role: "content",
  schema: SkillData,
});
