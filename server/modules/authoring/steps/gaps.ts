// ["sentence with ___", answer, why]; the choices are all the answers of the step
import { columns, WHY } from "../objectRows.ts";
import { example, listSchema, type LessonStep } from "../step.ts";

const shape = [["She never ___.", "gives up", "كلمة She مفرد، فالفعل بياخد s: gives up. أما give up فمع I و they."]];

export const gaps: LessonStep = {
  key: "gaps", required: true, shape,
  schema: listSchema(`3-10, ["sentence with ___", "answer", "why it is right, in Arabic (required)"]: ${example(shape)}`),
  guide: `- gaps (required, 3–10): ["sentence with ___ (exactly three underscores, once)", "answer", "why (rich Arabic, REQUIRED)"]. All answers of the lesson are offered as the choices for every gap, so use at least 2 different answers.`,
  fromObject: columns(["sentence", "text", "question"], ["answer"], WHY),
  check(value, report) {
    if (!report.list("gaps", value, { min: 3, max: 10 })) return;
    value.forEach((g, i) => {
      const p = `gaps[${i}]`;
      if (!Array.isArray(g) || g.length < 2 || g.length > 3) { report.add(`${p}: must be ["sentence with ___ for the gap", "answer", "why this answer is right (Arabic)"]`); return; }
      report.why(`${p}[2]`, g[2]);
      if (report.plain(`${p}[0]`, g[0], { max: 220 }) && g[0].split("___").length !== 2) report.add(`${p}[0]: must contain exactly one "___" (three underscores)`);
      if (report.plain(`${p}[1]`, g[1], { max: 40 }) && g[1].includes("_")) report.add(`${p}[1]: the answer must not contain "_"`);
    });
    if (value.every(g => Array.isArray(g)) && new Set(value.map(g => (g as unknown[])[1])).size < 2)
      report.add(`gaps: needs at least 2 different answers (all answers are shown as the choices)`);
  },
};
