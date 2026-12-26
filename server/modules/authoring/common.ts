// Rules shared by lessons and grammar units.
import { isObject } from "../../core/http/request.ts";
import type { Report } from "./report.ts";
import { UPLOADED_GRAMMAR_ID } from "./shared/_schema/ids.gen.ts";
import { bidiLint, type LintRule } from "./text/lint.ts";

export type Kind = "lesson" | "grammar" | "article" | "lab";
export interface Checked { ok: boolean; errors: string[] }
/** why:false = content stored before explanations became required (moving it to another track) */
export interface CheckOptions { why?: boolean }

/** CEFR level of every item (required): content is ordered by level, easiest first */
export const LEVELS = ["A1", "A2", "B1", "B2"];
export const GRAMMAR_ID = UPLOADED_GRAMMAR_ID;   // shared with the app (src/schema/shared/ids.ts)
/** what one database row can hold, not a writing limit */
const MAX_JSON = 800 * 1024;
export const NEW_TRACK_HINT = "a lesson needs an existing track: if this is a NEW subject, call create_track first (never reuse a track of a different subject). No create_track tool in your list? Create the track inside this same upload: add new_track:{\"id\":\"xx\",\"name\":\"...\",\"desc\":\"...\"} to the object and use that id";

export function checkLevel(level: unknown, report: Report): void {
  if (!LEVELS.includes(level as string)) report.add(`lvl: required CEFR level, one of ${LEVELS.join(", ")}`);
}

const MIXED: Record<LintRule, string> = {
  W2: "Latin , ; ? right after an Arabic word: use the Arabic ، ؛ ؟",
  W2b: "an Arabic sentence ending in ONE English word + \"?\": use ؟ (\"هل نحتاج Cache؟\")",
  W1: "English word + الـ + English word reads reversed: keep the English term whole (\"عن الـSystem Architecture\")",
  W8: "Arabic-Indic digits (٠-٩): use 0-9",
};
/** the Arabic/English writing rules on every string of the object */
export function checkMixedText(value: unknown, report: Report, path = ""): void {
  if (typeof value === "string") { for (const p of bidiLint(value)) report.add(`${path || "text"}: ${MIXED[p.rule]} (near "${p.at}")`); }
  else if (Array.isArray(value)) value.forEach((v, i) => { checkMixedText(v, report, path ? `${path}[${i}]` : String(i)); });
  else if (isObject(value)) for (const [k, v] of Object.entries(value)) checkMixedText(v, report, path ? `${path}.${k}` : k);
}

export interface Meta { kind: Kind; track: string; title: string; level: string; minutes: number | null }
/** the searchable columns, derived from the object itself (its single source of truth) */
export function metaOf(kind: Kind, o: Record<string, unknown>): Meta {
  const common = { kind, title: o.ar as string, level: o.lvl as string };
  return kind !== "grammar" ? { ...common, track: (o.id as string).split("-")[0] ?? "", minutes: o.min as number } : { ...common, track: o.t as string, minutes: null };
}
export function sizeError(o: unknown): string | null {
  const n = JSON.stringify(o).length;
  return n > MAX_JSON ? `content too large (${n} bytes > ${MAX_JSON})` : null;
}
