// A grammar unit (also a test or an exam): a rule + items the app turns into 7 question formats.
import { BUILTIN_GRAMMAR_IDS, TRACK_IDS } from "../builtin.gen.ts";
import { checkLevel, checkMixedText, GRAMMAR_ID, NEW_TRACK_HINT, type Checked, type CheckOptions } from "../common.ts";
import { AR, columns, WHY } from "../objectRows.ts";
import { Report } from "../report.ts";

const FIELDS = ["id", "t", "lvl", "en", "ar", "hook", "rule", "ex", "items"];
/** an item sent as an object → the list form */
export const itemFromObject = columns(["sentence", "en"], ["wrong", "options"], AR, WHY);

/** @returns the answer in the braces, or null when the sentence is not usable */
function checkSentence(p: string, sentence: unknown, seen: Set<string>, report: Report): string | null {
  report.sentence(p, sentence, 200);
  if (typeof sentence !== "string") return null;
  const answer = /^([^{}]*)\{([^{}]+)\}([^{}]*)$/.exec(sentence)?.[2];
  if (answer === undefined) { report.add(`${p}: must contain exactly one {answer} in curly braces, e.g. "She {has lived} here since 2019."`); return null; }
  if (answer !== answer.trim() || !answer.trim()) report.add(`${p}: no spaces just inside the braces: {has lived}, not { has lived }`);
  if (sentence.includes("___")) report.add(`${p}: use {answer}, not ___`);
  if (seen.has(sentence)) report.add(`${p}: duplicate item`);
  seen.add(sentence);
  return answer;
}
function checkWrong(p: string, wrong: unknown, answer: string | null, report: Report): void {
  if (!report.list(p, wrong, { min: 3, max: 5 })) return;
  wrong.forEach((w, k) => { if (report.plain(`${p}[${k}]`, w, { max: 60 }) && /[{}]/.test(w)) report.add(`${p}[${k}]: no braces in wrong options`); });
  if (new Set(wrong).size !== wrong.length) report.add(`${p}: wrong options must differ from each other`);
  if (answer !== null && wrong.includes(answer)) report.add(`${p}: a wrong option equals the answer "${answer}"`);
}
function checkItems(items: unknown, report: Report): void {
  if (!report.list("items", items, { min: 6, max: 60 })) return;
  const seen = new Set<string>();
  items.forEach((it, i) => {
    const p = `items[${i}]`;
    if (!Array.isArray(it) || it.length < 3 || it.length > 4) { report.add(`${p}: must be ["sentence with {answer}", ["wrong", "wrong", "wrong"], "Arabic meaning", "why this answer is right (Arabic)"]`); return; }
    checkWrong(`${p}[1]`, it[1], checkSentence(`${p}[0]`, it[0], seen, report), report);
    report.plain(`${p}[2]`, it[2], { max: 200 });
    report.why(`${p}[3]`, it[3]);
  });
}

export function validateGrammar(unit: unknown, trackIds: string[] = TRACK_IDS, { why = true }: CheckOptions = {}): Checked {
  const report = new Report(why);
  if (!report.object("unit", unit, FIELDS)) return { ok: false, errors: report.errors };
  if (typeof unit.id !== "string" || !GRAMMAR_ID.test(unit.id)) report.add(`id: must look like "g-p-<slug>", e.g. "g-p-mixed-cond" or "g-p-test-b1-1" (lowercase letters, digits, dashes)`);
  else if (BUILTIN_GRAMMAR_IDS.includes(unit.id)) report.add(`id: "${unit.id}" is a built-in unit id`);
  if (!trackIds.includes(unit.t as string)) report.add(`t: must be an existing track id: ${trackIds.join(", ")} (${NEW_TRACK_HINT})`);
  checkLevel(unit.lvl, report);
  report.plain("en", unit.en, { max: 100 });
  report.plain("ar", unit.ar, { min: 3, max: 120 });
  report.rich("hook", unit.hook, { max: 600 });
  report.explanation("rule", unit.rule, 8000);
  if (report.list("ex", unit.ex, { min: 1, max: 6, optional: true })) unit.ex.forEach((s, i) => { report.sentence(`ex[${i}]`, s, 160); });
  checkItems(unit.items, report);
  checkMixedText(unit, report);
  return { ok: !report.errors.length, errors: report.errors };
}
