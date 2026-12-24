// [question, options[], index of the right option or -1 for an opinion question, why]
import type { JsonObject } from "../../../core/http/request.ts";
import { only, pick, WHY } from "../objectRows.ts";
import type { Report } from "../report.ts";
import { example, listSchema, type LessonStep } from "../step.ts";

const shape = [["My boss shouted at everyone, but Sara ___ him.", ["stood up for", "stood up to", "looked up to"], 1,
  "<p>المدير هو اللي بيزعّق، وكلمة but بتقول إن سارة عملت عكس الباقيين: ماسكتتش.</p><p>يعني وقفت قصاده وواجهته، وده معنى stand up to: تقف قدام حد أقوى منك أو بيضايقك.</p><p>الاختيار اللي بيلخبط هو stood up for، والفرق كله في الكلمة الأخيرة:</p><ul><li>كلمة to معاها الشخص اللي إنت <b>ضده</b>: She stood up to her boss.</li><li>كلمة for معاها الشخص اللي إنت <b>معاه</b> وبتدافع عنه: She stood up for her friend.</li></ul><p>أما looked up to فمعناها إنها شايفاه قدوة، ومحدش بيتخذ قدوة من واحد بيزعّق للناس.</p>"]];
const INDEX = ["correctIndex", "correct_index", "answerIndex", "answer_index"], ANSWER = ["answer", "correct"], OPTIONS = ["options", "choices"], QUESTION = ["question", "q"];

function fromObject(row: JsonObject): unknown[] | null {
  if (!only(row, [...QUESTION, ...OPTIONS, ...INDEX, ...ANSWER, ...WHY])) return null;
  const options = pick(row, OPTIONS), answer = pick(row, ANSWER);
  let index = pick(row, INDEX);
  if (index === undefined) {                       // a bare number may count from 1: do not guess
    index = typeof answer === "string" && Array.isArray(options) ? options.indexOf(answer) : -1;
    if (index === -1) return null;
  }
  return [pick(row, QUESTION), options, index, pick(row, WHY)];
}
function checkOptions(p: string, options: unknown, right: unknown, report: Report): void {
  if (!report.list(`${p}[1]`, options, { min: 2, max: 5 })) return;
  options.forEach((o, k) => { report.plain(`${p}[1][${k}]`, o, { max: 120 }); });
  if (new Set(options).size !== options.length) report.add(`${p}[1]: options must be different from each other`);
  if (!(Number.isInteger(right) && (right as number) >= -1 && (right as number) < options.length))
    report.add(`${p}[2]: must be the 0-based index of the right option (0..${options.length - 1}), or -1 for an opinion question with no wrong answer`);
}

export const quiz: LessonStep = {
  key: "quiz", required: true, shape, fromObject,
  schema: listSchema(`2-8, ["question", [options], index of the right option counting from 0, "why (required): the full reason in Arabic, as you would explain it to someone who got it wrong"]: ${example(shape)}`),
  guide: `- quiz (required, 2–8): ["question", ["option", ... 2–5], correctIndex (0-based) or -1 for an opinion question, "why (rich Arabic, REQUIRED, also for opinion questions)"].`,
  check(value, report) {
    if (report.list("quiz", value, { min: 2, max: 8 })) value.forEach((q, i) => {
      const p = `quiz[${i}]`;
      if (!Array.isArray(q) || q.length < 3 || q.length > 4) { report.add(`${p}: must be ["question", ["option", ...], correctIndex, "why this answer is right (Arabic)"]`); return; }
      report.plain(`${p}[0]`, q[0], { max: 220 });
      checkOptions(p, q[1], q[2], report);
      report.why(`${p}[3]`, q[3]);
    });
  },
};
