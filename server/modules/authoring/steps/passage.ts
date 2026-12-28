// {title, text, glossary}: one long passage where every word can be tapped. The word-by-word check is the
// same code the app runs (../shared/passage, generated from src/exercises/passage/shared).
import type { JsonObject } from "../../../core/http/request.ts";
import { ARABIC, type Report } from "../report.ts";
import { DICTIONARY } from "../shared/passage/dictionary.gen.ts";
import { GLOSSARY_MAX, passageProblems, SENTENCES_MAX, TEXT_MAX, TEXT_MIN } from "../shared/passage/problems.gen.ts";
import type { GlossaryEntry, SentenceEntry } from "../shared/passage/types.gen.ts";
import { objectSchema, type LessonStep } from "../step.ts";
import { passageExample } from "./passageExample.ts";

const shape = { title: "English title", text: "300-8000 characters. Paragraphs split by a blank line...",
  glossary: [{ en: "pick up", ar: "يشيل", split: true }, { en: "pull request", ar: "طلب دمج الكود", forms: ["PRs"], note: "optional" }] };
const FIELDS = ["en", "ar", "forms", "split", "in", "mark", "note"];

export function english(report: Report, path: string, v: unknown, max: number): v is string {
  if (!report.plain(path, v, { max })) return false;
  if (ARABIC.test(v)) report.add(`${path}: must be English (no Arabic letters)`);
  return true;
}
function arabic(report: Report, path: string, v: unknown, max: number): void {
  if (report.plain(path, v, { max }) && !ARABIC.test(v)) report.add(`${path}: must be Arabic (Egyptian); English words inside it are fine`);
}

/** one row, as {en, ar, …} or ["en", "ar"] */
function entry(report: Report, path: string, row: unknown): GlossaryEntry | null {
  const o = Array.isArray(row) && row.length === 2 ? { en: row[0] as unknown, ar: row[1] as unknown } : row;
  if (!report.object(path, o, FIELDS)) return null;
  const before = report.errors.length;
  english(report, `${path}.en`, o.en, 80);
  arabic(report, `${path}.ar`, o.ar, 120);
  if (o.note !== undefined) arabic(report, `${path}.note`, o.note, 300);
  if (o.in !== undefined) english(report, `${path}.in`, o.in, 200);
  for (const k of ["split", "mark"]) if (o[k] !== undefined && typeof o[k] !== "boolean") report.add(`${path}.${k}: must be true or false`);
  if (report.list(`${path}.forms`, o.forms, { max: 12, optional: true })) o.forms.forEach((f, i) => { english(report, `${path}.forms[${i}]`, f, 80); });
  return report.errors.length === before ? o as unknown as GlossaryEntry : null;
}

/** one sentence that means something only as a whole */
function whole(report: Report, path: string, row: unknown): SentenceEntry | null {
  if (!report.object(path, row, ["en", "ar", "note"])) return null;
  const before = report.errors.length;
  english(report, `${path}.en`, row.en, 400);
  arabic(report, `${path}.ar`, row.ar, 600);
  if (row.note !== undefined) arabic(report, `${path}.note`, row.note, 300);
  return report.errors.length === before ? row as unknown as SentenceEntry : null;
}

/** what tells a passage in a lesson from an article: where its fields are, how short it may be, and whether the author gives every word its meaning */
export interface TextRules { at: string; min: number; plain: boolean }

/** title, text, glossary and sentences: the shape first, then every word of the text */
export function checkTappable(value: JsonObject, report: Report, { at, min, plain }: TextRules): void {
  const { title, text, glossary, sentences } = value;
  english(report, `${at}title`, title, 100);
  const textOk = english(report, `${at}text`, text, TEXT_MAX) && text.length >= min;
  if (typeof text === "string" && text.length < min) report.add(`${at}text: too short (${text.length} < ${min} characters)`);
  const wholes = report.list(`${at}sentences`, sentences, { min: 0, max: SENTENCES_MAX, optional: true }) ? sentences.map((s, i) => whole(report, `${at}sentences[${i}]`, s)) : [];
  if (!report.list(`${at}glossary`, glossary, { min: 1, max: GLOSSARY_MAX })) return;
  const rows = glossary.map((g, i) => entry(report, `${at}glossary[${i}]`, g));
  // the words are matched only when every row can be read: a broken row would list its words as missing
  if (!textOk || !rows.every(r => r !== null) || !wholes.every(s => s !== null)) return;
  for (const p of passageProblems({ title: String(title), text, glossary: rows, sentences: wholes }, { plain })) {
    const path = p.path.map(x => (typeof x === "number" ? `[${x}]` : `.${x}`)).join("").slice(1);
    report.add(`${at}${path}: ${p.message}`);
  }
}

export const passage: LessonStep = {
  key: "passage", shape,
  schema: objectSchema("Optional long tap-any-word text {title, text, glossary: [{en, ar}], sentences?}; see get_authoring_guide"),
  guide: `- passage (optional): {title, text, glossary, sentences?}: a long English passage (${TEXT_MIN}–${TEXT_MAX} characters, paragraphs separated by a blank line) in
  which the learner taps ANY word to see its Arabic meaning. Plain text, no [ ] links needed. Use it for a long text INSIDE a lesson; reading for its own sake is an article (section C).
  glossary = [{"en": unit in base form, "ar": Arabic meaning, "split"?: true, "forms"?: [...], "note"?: Arabic}], 1–${GLOSSARY_MAX} entries.
  * EVERY word of the text needs a meaning: from your glossary, or from the built-in basic words listed below. One upload lists all missing words.
  * A phrasal verb, idiom, collocation or technical term is ONE entry ("run out of", "pull request"): tapping any of its words shows the whole
    unit. Never add its verb or preposition alone instead of it. A word that also appears alone elsewhere gets its own entry too.
  * Inflections are automatic for the first word (pick up: picks/picked/picking; run: ran; write: written) and plurals for the last word
    (pull requests). Other written forms go in "forms" (children, better).
  * "split": true for a phrasal verb whose object can sit inside ("pick it up", "figured the problem out"): the parts are found up to 4 words apart.
    Where that is not enough, link every part in the text: [picked|pick up] ... [up|pick up].
  * "in": "the words around it" on an entry whose meaning holds only there, when one word means two things in the text.
  * "sentences" (optional): [{"en": the sentence exactly as written, "ar": its real meaning, "note"?}] for a sentence that means something only as a whole.
  * Every glossary entry must appear in the text; one entry per unit. Give names and numbers-with-letters an entry too.
  * Built-in words (no entry needed; add one only to give a better meaning): ${Object.keys(DICTIONARY).join(", ")}.
  Complete valid example: ${JSON.stringify(passageExample)}`,
  check(value, report) {
    if (value !== undefined && report.object("passage", value, ["title", "text", "glossary", "sentences"])) checkTappable(value, report, { at: "passage.", min: TEXT_MIN, plain: false });
  },
};
