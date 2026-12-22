// shadow (repeat aloud) and mission (free speaking / writing): no right answer to check
import { example, listSchema, type LessonStep } from "../step.ts";

const shadowShape = ["Don't give up."], missionShape = ["Open English task.", "تلميح بالعربي"];

export const shadow: LessonStep = {
  key: "shadow", shape: shadowShape, schema: listSchema(`Optional: ${example(shadowShape)}`),
  guide: "- shadow (optional, 1–6): short English sentences to repeat aloud.",
  check(value, report) {
    if (report.list("shadow", value, { min: 1, max: 6, optional: true })) value.forEach((s, i) => { report.sentence(`shadow[${i}]`, s, 160); });
  },
};
export const mission: LessonStep = {
  key: "mission", shape: missionShape, schema: listSchema(`Optional: ${example(missionShape)}`),
  guide: `- mission (optional): ["open English speaking/writing task", "Arabic hint"].`,
  check(value, report) {
    if (value === undefined) return;
    if (!Array.isArray(value) || value.length < 1 || value.length > 2) { report.add(`mission: must be ["English task/question", "Arabic hint (optional)"]`); return; }
    value.forEach((text, i) => { report.plain(`mission[${i}]`, text, { max: 300 }); });
  },
};
