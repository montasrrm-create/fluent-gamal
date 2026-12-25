// The five question types of a lab. After the shape is right, the author's own answer is graded: it must pass.
import type { JsonObject } from "../../core/http/request.ts";
import { ARABIC, type Report } from "./report.ts";
import { countWords, grade, plainTerm, rightAnswer } from "./shared/_lab/grade.gen.ts";
import type { ChoiceQ, FieldsQ, MatchQ, Question, QuestionType, WriteQ } from "./shared/_lab/types.gen.ts";

/** shown to someone who is stuck; never the answer itself */
function hint(report: Report, at: string, v: unknown): void {
  if (v === undefined || v === "") report.add(`${at}.hint: required, in Egyptian Arabic: where to look or how to think, shown after a wrong try. Never the answer itself`);
  else { report.explanation(`${at}.hint`, v); if (typeof v === "string" && !ARABIC.test(v)) report.add(`${at}.hint: must be Arabic (Egyptian)`); }
}
function repeated(report: Report, at: string, values: unknown[], what: string): void {
  const twice = values.map(String).find((v, i, all) => all.indexOf(v) !== i);
  if (twice !== undefined) report.add(`${at}: ${what} "${twice.slice(0, 60)}" appears twice`);
}
const terms = (report: Report, at: string, v: unknown, max = 30): v is string[] => {
  if (!report.list(at, v, { max })) return false;
  const bad = v.findIndex(x => typeof x !== "string" || !plainTerm(x.replace(/\*$/, "")));
  if (bad >= 0) report.add(`${at}[${bad}]: must be a non-empty string`);
  return bad < 0;
};

function choice(report: Report, at: string, q: JsonObject): void {
  if (!report.list(`${at}.options`, q.options, { min: 2, max: 8 })) return;
  q.options.forEach((o, i) => {
    const path = `${at}.options[${i}]`;
    if (!report.object(path, o, ["text", "right", "why"])) return;
    report.plain(`${path}.text`, o.text, { max: 300 });
    if (o.right !== undefined && typeof o.right !== "boolean") report.add(`${path}.right: true on a right option, left out on the others`);
    report.why(`${path}.why`, o.why);
  });
  const options = q.options as Partial<ChoiceQ["options"][number]>[], rights = options.filter(o => o?.right === true).length;
  repeated(report, `${at}.options`, options.map(o => o?.text), "option");
  if (!rights) report.add(`${at}.options: mark the right one with "right": true (two or more = the learner ticks all of them)`);
  else if (rights === options.length) report.add(`${at}.options: every option is right, so nothing is asked. Add a tempting wrong one`);
}
function fields(report: Report, at: string, q: JsonObject): void {
  hint(report, at, q.hint);
  if (!report.list(`${at}.fields`, q.fields, { max: 8 })) return;
  q.fields.forEach((f, i) => {
    const path = `${at}.fields[${i}]`;
    if (!report.object(path, f, ["label", "accept", "why", "wrong"])) return;
    report.plain(`${path}.label`, f.label, { max: 200 });
    report.why(`${path}.why`, f.why);
    const accept = terms(report, `${path}.accept`, f.accept) ? f.accept.map(plainTerm) : [];
    if (!report.list(`${path}.wrong`, f.wrong, { max: 10, optional: true })) return;
    f.wrong.forEach((w, k) => {
      const place = `${path}.wrong[${k}]`;
      if (!report.object(place, w, ["is", "why"])) return;
      report.why(`${place}.why`, w.why);
      const both = terms(report, `${place}.is`, w.is) ? w.is.find(x => accept.includes(plainTerm(x))) : undefined;
      if (both) report.add(`${place}.is: "${both}" is also in accept. It cannot be right and wrong`);
    });
  });
  repeated(report, `${at}.fields`, q.fields.map(f => (f as Partial<FieldsQ["fields"][number]>)?.label), "label");
}
function match(report: Report, at: string, q: JsonObject): void {
  hint(report, at, q.hint);
  if (!report.list(`${at}.pairs`, q.pairs, { min: 2, max: 8 })) return;
  q.pairs.forEach((p, i) => {
    const path = `${at}.pairs[${i}]`;
    if (!report.object(path, p, ["left", "right", "why"])) return;
    report.plain(`${path}.left`, p.left, { max: 200 });
    report.plain(`${path}.right`, p.right, { max: 300 });
    report.why(`${path}.why`, p.why);
  });
  const pairs = q.pairs as Partial<MatchQ["pairs"][number]>[];
  repeated(report, `${at}.pairs`, pairs.map(p => p?.left), "left side");
  if (new Set(pairs.map(p => p?.right)).size < 2) report.add(`${at}.pairs: all the right sides are the same, so there is nothing to match`);
}
function order(report: Report, at: string, q: JsonObject): void {
  hint(report, at, q.hint);
  report.why(`${at}.why`, q.why);
  if (!report.list(`${at}.items`, q.items, { min: 3, max: 8 })) return;
  q.items.forEach((x, i) => { report.plain(`${at}.items[${i}]`, x, { max: 300 }); });
  repeated(report, `${at}.items`, q.items, "item");
}
function write(report: Report, at: string, q: JsonObject): void {
  report.integer(`${at}.words`, q.words, 5, 200);
  report.why(`${at}.why`, q.why);
  if (report.plain(`${at}.model`, q.model, { min: 20, max: 2000 }) && ARABIC.test(q.model)) report.add(`${at}.model: the model answer must be English`);
  if (!report.list(`${at}.criteria`, q.criteria, { min: 2, max: 8 })) return;
  q.criteria.forEach((c, i) => {
    const path = `${at}.criteria[${i}]`;
    if (!report.object(path, c, ["name", "need", "tip"])) return;
    report.arabic(`${path}.name`, c.name, 160, "must be Arabic (Egyptian): what a good answer does, e.g. \"قلت السبب\"");
    report.why(`${path}.tip`, c.tip);
    if (report.list(`${path}.need`, c.need, { max: 6 })) c.need.forEach((g, k) => { terms(report, `${path}.need[${k}]`, g, 60); });
  });
  repeated(report, `${at}.criteria`, q.criteria.map(c => (c as Partial<WriteQ["criteria"][number]>)?.name), "criterion");
}

const TYPES: Record<QuestionType, { fields: string[]; check: (report: Report, at: string, q: JsonObject) => void }> = {
  choice: { fields: ["options"], check: choice },
  fields: { fields: ["hint", "fields"], check: fields },
  match: { fields: ["hint", "pairs"], check: match },
  order: { fields: ["hint", "items", "why"], check: order },
  write: { fields: ["words", "criteria", "model", "why"], check: write },
};

/** the rubric against the author's own answer, and against text that shows no understanding */
function checkRubric(report: Report, at: string, q: WriteQ, task: string): void {
  const words = countWords(q.model);
  if (words < q.words) report.add(`${at}.model: has ${words} words, fewer than the ${q.words} asked of the learner`);
  else for (const p of grade(q, q.model).parts) if (!p.ok) {
    const c = q.criteria[p.at];
    report.add(`${at}.criteria[${p.at}]: your own model answer fails it ("${c?.name ?? ""}"). It needs one term of each group: ${JSON.stringify(c?.need)}. Add the wording you used, or fix the model`);
  }
  if (grade(q, `${q.q} ${task} ${"word ".repeat(q.words)}`).ok) report.add(`${at}.criteria: copying the task text passes all of them. Ask for something the learner finds in the documentation (a function name, a condition)`);
}
/** `task` = the text of the scenario */
export function checkQuestion(report: Report, at: string, q: unknown, task: string): void {
  const type = TYPES[(q as Partial<Question> | null)?.type as QuestionType] as (typeof TYPES)[QuestionType] | undefined;
  if (!type) { report.add(`${at}.type: one of ${Object.keys(TYPES).join(", ")}`); return; }
  if (!report.object(at, q, ["type", "q", ...type.fields])) return;
  const before = report.errors.length;
  report.plain(`${at}.q`, q.q, { min: 5, max: 400 });
  type.check(report, at, q);
  if (report.errors.length > before) return;
  const sound = q as unknown as Question;
  if (sound.type === "write") checkRubric(report, at, sound, task);
  else if (!grade(sound, rightAnswer(sound)).ok) report.add(`${at}: its right answer does not pass its own check. Look for two entries that read the same`);
}
