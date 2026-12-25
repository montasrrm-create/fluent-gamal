// A lab («تطبيق عملي»): a realistic task solved step by step from real documentation. Checked here with the same rules the app
// grades with (shared/_lab), so a question nobody can pass, or anybody can, never reaches a learner.
import type { JsonObject } from "../../core/http/request.ts";
import { TRACK_IDS } from "./builtin.gen.ts";
import { checkLevel, checkMixedText, NEW_TRACK_HINT, type Checked, type CheckOptions } from "./common.ts";
import { checkQuestion } from "./labQuestion.ts";
import { ARABIC, Report } from "./report.ts";
import { keyOf } from "./shared/_lab/key.gen.ts";
import { SKILLS, type Question } from "./shared/_lab/types.gen.ts";

export const LAB_LIMITS = { steps: [2, 10], questions: [1, 6], quote: 400, code: 4000, text: [80, 3000] } as const;
const FIELDS = ["id", "ar", "lvl", "min", "intro", "task", "words", "sources", "checked", "steps"];
const STEP_FIELDS = ["skill", "title", "lead", "links", "quote", "code", "lesson", "questions"];
/** "<track>-lab…": tells a lab from a lesson ("-p…"), an article ("-a…") and a grammar unit ("g-p-…") by its id alone */
export const LAB_ID = /^[a-z][a-z0-9]*-lab[a-z0-9]+(?:-[a-z0-9]+)*$/;
const LESSON_ID = /^[a-z][a-z0-9]*-[a-z0-9]+(?:-[a-z0-9]+)*$/;

function english(report: Report, path: string, v: unknown, [min, max]: readonly [number, number]): void {
  if (report.plain(path, v, { min, max }) && ARABIC.test(v)) report.add(`${path}: must be English, as in a real job (no Arabic letters)`);
}
function checkLinks(report: Report, path: string, v: unknown): void {
  if (!report.list(path, v, { max: 12 })) return;
  v.forEach((l, i) => {
    const at = `${path}[${i}]`;
    if (!report.object(at, l, ["label", "url"])) return;
    report.plain(`${at}.label`, l.label, { max: 160 });
    if (typeof l.url !== "string" || !/^https:\/\/[^\s/]+\.[^\s]+$/.test(l.url)) report.add(`${at}.url: must be a full https:// address of the page itself (open it yourself first)`);
  });
}
function checkTask(report: Report, lab: JsonObject): void {
  if (report.object("task", lab.task, ["title", "text"])) {
    english(report, "task.title", lab.task.title, [3, 120]);
    english(report, "task.text", lab.task.text, LAB_LIMITS.text);
  }
  if (!report.list("words", lab.words, { max: 12, optional: true })) return;
  lab.words.forEach((w, i) => {
    if (!report.object(`words[${i}]`, w, ["en", "ar"])) return;
    english(report, `words[${i}].en`, w.en, [1, 60]);
    report.plain(`words[${i}].ar`, w.ar, { max: 120 });
  });
}
function checkDate(report: Report, v: unknown): void {
  if (typeof v !== "string" || !/^\d{4}-\d\d-\d\d$/.test(v) || Number.isNaN(Date.parse(v)))
    report.add('checked: must be "YYYY-MM-DD", the day you opened every source page and compared every answer with it');
}
/** what a step may have besides its questions */
function checkMaterial(report: Report, at: string, step: JsonObject): void {
  if (step.links !== undefined) checkLinks(report, `${at}.links`, step.links);
  if (step.quote !== undefined) english(report, `${at}.quote`, step.quote, [1, LAB_LIMITS.quote]);
  const { code, lesson } = step;
  if (code !== undefined && (typeof code !== "string" || !code.trim() || code.length > LAB_LIMITS.code)) report.add(`${at}.code: must be a string of at most ${LAB_LIMITS.code} characters, with \\n line breaks`);
  if (lesson !== undefined && !LESSON_ID.test(String(lesson))) report.add(`${at}.lesson: the id of the lesson that teaches this skill, e.g. "ai-p07"`);
}
function checkStep(report: Report, at: string, step: unknown, task: string): void {
  if (!report.object(at, step, STEP_FIELDS)) return;
  if (!SKILLS.includes(step.skill as (typeof SKILLS)[number])) report.add(`${at}.skill: one of ${SKILLS.join(", ")}`);
  report.plain(`${at}.title`, step.title, { min: 3, max: 120 });
  report.arabic(`${at}.lead`, step.lead, 1200, "must be Arabic (Egyptian): what to do in this step");
  checkMaterial(report, at, step);
  if (report.list(`${at}.questions`, step.questions, { min: LAB_LIMITS.questions[0], max: LAB_LIMITS.questions[1] }))
    step.questions.forEach((q, i) => { checkQuestion(report, `${at}.questions[${i}]`, q, task); });
}
/** an answer is saved under what its question asks, so the same question twice would share one answer */
function checkRepeats(report: Report, steps: unknown[]): void {
  const seen = new Map<string, string>();
  steps.forEach((s, i) => { (s as { questions: Question[] }).questions.forEach((q, k) => {
    const at = `steps[${i}].questions[${k}]`, key = keyOf(q), before = seen.get(key);
    if (before) report.add(`${at}: the same question as ${before}. Ask something else`);
    seen.set(key, at);
  }); });
}

function checkId(report: Report, id: unknown, trackIds: string[]): void {
  if (typeof id !== "string" || !LAB_ID.test(id) || !trackIds.includes(id.split("-")[0] ?? ""))
    report.add(`id: must look like "<track>-lab<number or slug>", e.g. "ai-lab01" (lowercase; track one of ${trackIds.join(", ")}; ${NEW_TRACK_HINT.replace("a lesson", "a lab")})`);
}
export function validateLab(lab: unknown, trackIds: string[] = TRACK_IDS, { why = true }: CheckOptions = {}): Checked {
  const report = new Report(why);
  if (!report.object("lab", lab, FIELDS)) return { ok: false, errors: report.errors };
  const task = String((lab.task as JsonObject | undefined)?.text ?? "");
  checkId(report, lab.id, trackIds);
  report.arabic("ar", lab.ar, 120, "must be Arabic (Egyptian): name the problem, not the technology");
  checkLevel(lab.lvl, report);
  report.integer("min", lab.min, 3, 90);
  report.arabic("intro", lab.intro, 600, "must be Arabic (Egyptian): one or two lines that make the learner want to solve it");
  checkTask(report, lab);
  checkLinks(report, "sources", lab.sources);
  checkDate(report, lab.checked);
  if (report.list("steps", lab.steps, { min: LAB_LIMITS.steps[0], max: LAB_LIMITS.steps[1] })) {
    lab.steps.forEach((s, i) => { checkStep(report, `steps[${i}]`, s, task); });
    if (!report.errors.length) checkRepeats(report, lab.steps);
  }
  checkMixedText(lab, report);
  return { ok: !report.errors.length, errors: report.errors };
}
