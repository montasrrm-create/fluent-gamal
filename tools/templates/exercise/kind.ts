// __NAME__: TODO one line on what the learner does.
import { z } from "zod";
import { english } from "@schema/text";
import { defineKind } from "../_core/kind";

const Item = z.object({
  prompt: english(220),
  answer: english(80),
}).strict();

export const __Pascal__Data = z.object({
  items: z.array(Item).min(1).max(10),
}).strict();
export type __Pascal__Data = z.infer<typeof __Pascal__Data>;

export type __Pascal__Item = z.infer<typeof Item>;

export default defineKind<__Pascal__Data, __Pascal__Item>({
  type: "__TYPE__",
  name: "__NAME__",
  blurb: "TODO: سطر بيشرح النوع للمتعلم",
  icon: "circle-help",
  role: "exercise",
  schema: __Pascal__Data,
  items: data => data.items,
  itemKey: (_item, i) => String(i),
});
