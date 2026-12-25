// Obvious slips INSIDE a lesson or a unit ("level" for "lvl", {en, ar} for ["en", "ar"]). Only when the meaning is certain: content is never guessed.
import { itemFromObject, LESSON_STEPS, SHAPES, type Kind } from "../../authoring/index.ts";
import { isObject, type JsonObject } from "../../../core/http/request.ts";

type RowReader = (row: JsonObject) => unknown[] | null;
const RENAME: Record<Kind, Record<string, string>> = {
  lesson: { level: "lvl", cefr: "lvl", minutes: "min", vocabulary: "words", vocab: "words", glossary: "gloss" },
  grammar: { level: "lvl", cefr: "lvl", track: "t", examples: "ex", questions: "items" },
  article: { level: "lvl", cefr: "lvl", minutes: "min", hook: "intro", words: "glossary", vocabulary: "glossary" },
  lab: { level: "lvl", cefr: "lvl", minutes: "min", hook: "intro", scenario: "task", vocabulary: "words" },
};
const ROWS: Record<Kind, [string, RowReader][]> = {
  lesson: LESSON_STEPS.flatMap(({ key, fromObject }) => fromObject ? [[key, fromObject] as [string, RowReader]] : []),
  grammar: [["items", itemFromObject]],
  article: [], lab: [],
};

function renameFields(kind: Kind, o: JsonObject, notes: string[]): void {
  for (const [from, to] of Object.entries(RENAME[kind])) if (o[from] !== undefined && o[to] === undefined) {
    o[to] = o[from]; Reflect.deleteProperty(o, from); notes.push(`field "${from}" read as "${to}"`);
  }
}
function fixHeader(kind: Kind, o: JsonObject, notes: string[]): void {
  if (kind === "lesson" && o.ar === undefined && typeof o.title === "string" && /[\u0600-\u06FF]/.test(o.title)) {
    o.ar = o.title; delete o.title; notes.push('field "title" read as "ar"');
  }
  if (kind !== "grammar" && typeof o.min === "string" && /^\d+$/.test(o.min)) { o.min = Number(o.min); notes.push("min: text turned into a number"); }
  if (typeof o.lvl === "string" && /^[ab][12]$/.test(o.lvl)) { o.lvl = o.lvl.toUpperCase(); notes.push("lvl: written in capitals"); }
}
/** an entry sent as an object → the list form; anything unclear stays as it is and is reported by the validator */
function toRow(entry: unknown, read: RowReader): unknown {
  const row = isObject(entry) ? read(entry) : null;
  if (!row || row.slice(0, 2).some(v => v === undefined)) return entry;
  while (row.at(-1) === undefined) row.pop();
  return row;
}
/** the right option written out instead of its index */
function quizAnswer(entry: unknown): unknown {
  if (!Array.isArray(entry)) return entry;
  const [question, options, answer, ...rest] = entry as unknown[];
  return typeof answer === "string" && Array.isArray(options) && options.includes(answer) ? [question, options, options.indexOf(answer), ...rest] : entry;
}
export function fixObject(kind: Kind, source: JsonObject, notes: string[]): JsonObject {
  const o = { ...source };
  renameFields(kind, o, notes);
  fixHeader(kind, o, notes);
  for (const [field, read] of ROWS[kind]) {
    const entries = o[field];
    if (!Array.isArray(entries)) continue;
    const fixed = entries.map(e => field === "quiz" ? quizAnswer(toRow(e, read)) : toRow(e, read)), changed = fixed.filter((e, i) => e !== entries[i]).length;
    o[field] = fixed;
    if (changed) notes.push(`${field}: ${changed} entries turned into the list form ${JSON.stringify((SHAPES[kind][field] as unknown[])[0])}`);
  }
  return o;
}
