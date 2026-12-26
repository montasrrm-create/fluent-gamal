// Collects "path: problem" lines the uploading AI can fix from. Every step checks its data through these.
import { isObject, type JsonObject } from "../../core/http/request.ts";
import { ARABIC, EMOJI, plainProblems, richProblems, RICH_MARKERS, wallOfText } from "./textRules.ts";

export { ARABIC } from "./textRules.ts";
interface Size { min?: number; max?: number; optional?: boolean }
/** a "why" that only says the answer is right: «عشان دي الإجابة الصح.», «لأنها الصح»… (explain everything, never this) */
const EMPTY_WHY = /^(?:(?:عشان|لأن|لان|علشان)(?:ها)?\s+)?(?:دي|ده|هي|هو)?\s*(?:الإجابة|الاجابة|الكلمة|الاختيار)?\s*(?:الصح|الصحيحة|الصحيح|الصح هنا|المناسبة|الأنسب)[.!؟،\s]*$/;

export class Report {
  readonly errors: string[] = [];
  /** explanations and layout are required for new uploads; items stored before that rule may lack them */
  readonly strict: boolean;
  constructor(strict = true) { this.strict = strict; }
  add(message: string): void { this.errors.push(message); }

  /** plain text: shown as is, so HTML would show literally and emoji are stripped */
  plain(path: string, v: unknown, { min = 1, max = 300, optional = false }: Size = {}): v is string {
    if (v === undefined && optional) return false;
    if (typeof v !== "string") { this.add(`${path}: must be a string`); return false; }
    if (v.trim().length < min) { this.add(`${path}: must not be empty${min > 1 ? ` (at least ${min} characters)` : ""}`); return false; }
    for (const problem of plainProblems(v, max)) this.add(`${path}: ${problem}`);
    return true;
  }
  /** rich HTML: a small whitelist of tags, only class="en" / "formula". No length limit, on purpose: a limit teaches authors to
   *  squeeze an explanation until nobody understands it */
  rich(path: string, v: unknown, { optional = false }: Size = {}): v is string {
    if (v === undefined && optional) return false;
    if (typeof v !== "string" || !v.trim()) { this.add(`${path}: must be a non-empty string`); return false; }
    if (EMOJI.test(v.replace(RICH_MARKERS, ""))) this.add(`${path}: no emoji allowed (only the markers ❌ ✅ ⚠️ 💡, which become icons)`);
    for (const problem of richProblems(v)) this.add(`${path}: ${problem}`);
    return true;
  }
  /** rich HTML that explains something long: also laid out, never a wall of sentences */
  explanation(path: string, v: unknown): void {
    if (this.rich(path, v)) this.layout(path, v);
  }
  private layout(path: string, v: string): void {
    if (this.strict) for (const w of wallOfText(v)) this.add(`${path}: ${w.sentences} sentences run on in one paragraph (near "${w.near}…"). Keep every word and only split it: one idea per <p>, points as <ul><li>, the formula in <div class="formula">. Do not shorten it`);
  }
  /** the explanation shown after EVERY answer, right or wrong */
  why(path: string, v: unknown): void {
    if (v === undefined || v === null || v === "") {
      if (this.strict) this.add(`${path}: missing explanation. Every question needs one, in Egyptian Arabic: explain to a learner who got it wrong why this is the answer, as fully as the point needs`);
      return;
    }
    if (!this.rich(path, v) || !this.strict) return;
    const text = v.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (EMPTY_WHY.test(text)) this.add(`${path}: says only that it is the right answer ("${text}"). Explain everything: what in the sentence decides it, the rule, an example, and why the other choice is wrong`);
    else if (text.length < 20 || !ARABIC.test(text)) this.add(`${path}: too thin to teach anything (${text.length} characters). Explain it in Arabic the way a teacher answers "ليه؟": what decides the answer, how it works, and what goes wrong with the other choice`);
    this.layout(path, v);
  }
  list(path: string, v: unknown, { min = 1, max = 50, optional = false }: Size = {}): v is unknown[] {
    if (v === undefined && optional) return false;
    if (!Array.isArray(v)) { this.add(`${path}: must be an array`); return false; }
    if (v.length < min) this.add(`${path}: needs at least ${min} entries (has ${v.length})`);
    if (v.length > max) this.add(`${path}: at most ${max} entries (has ${v.length})`);
    return true;
  }
  object(path: string, v: unknown, allowed: string[]): v is JsonObject {
    if (!isObject(v)) { this.add(`${path}: must be an object`); return false; }
    for (const k of Object.keys(v)) if (!allowed.includes(k)) this.add(`${path}: unknown field "${k}" (allowed: ${allowed.join(", ")})`);
    return true;
  }
  integer(path: string, v: unknown, low: number, high: number): void {
    if (!Number.isInteger(v) || (v as number) < low || (v as number) > high) this.add(`${path}: must be an integer from ${low} to ${high}`);
  }
  sentence(path: string, v: unknown, max = 200): void {
    if (this.plain(path, v, { max }) && /\s{2,}/.test(v)) this.add(`${path}: use single spaces between words`);
  }
  arabic(path: string, v: unknown, max: number, message: string): void {
    if (this.plain(path, v, { min: 3, max }) && !ARABIC.test(v)) this.add(`${path}: ${message}`);
  }
}
