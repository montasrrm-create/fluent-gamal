// An OLD lesson object (data/*.js, lessons uploaded before the rebuild) → a lesson in the new format.
// Each part goes through its type's own converter (legacy.gen.ts); the order is the old lesson's order (js/lesson.js).
// Parts with no converter yet are listed in `skipped`, never silently lost: the conversion tool reports them.
import type { Lesson } from "@schema/lesson";
import { FROM_LEGACY } from "./legacy.gen";

/** old lesson.js order; "match" is built from the words, right after them */
export const LEGACY_ORDER = ["story", "skill", "note", "words", "match", "gaps", "quiz", "order", "translate", "shadow", "mission"] as const;

/** old fields that are steps, by the type that converts them (match has no field of its own) */
const FIELD: Record<string, string> = { match: "words" };
/** old fields that are lesson metadata, not steps */
const META = new Set(["id", "level", "lvl", "ar", "min", "intro", "words", "gloss"]);

export interface Converted { lesson: Lesson; skipped: string[] }

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const pairs = (v: unknown): [string, string][] => (Array.isArray(v) ? v : []).flatMap((x: unknown): [string, string][] =>
  Array.isArray(x) && typeof x[0] === "string" && typeof x[1] === "string" ? [[x[0].trim(), x[1].trim()]] : []);

function steps(L: Record<string, unknown>): { steps: Lesson["steps"]; used: Set<string> } {
  const used = new Set<string>();
  const out: Lesson["steps"] = [];
  for (const type of LEGACY_ORDER) {
    const convert = FROM_LEGACY[type];
    const data = convert && L[FIELD[type] ?? type] !== undefined ? convert(L) : undefined;
    if (data === undefined) continue;
    out.push({ type, data });
    used.add(FIELD[type] ?? type);
  }
  return { steps: out, used };
}

export function fromLegacyLesson(L: Record<string, unknown>): Converted {
  const id = str(L["id"]);
  const { steps: list, used } = steps(L);
  const gloss = pairs(L["gloss"]);
  const lesson: Lesson = {
    id,
    track: id.slice(0, 2),
    lvl: str(L["level"]) as Lesson["lvl"],
    title: str(L["ar"]),
    minutes: typeof L["min"] === "number" ? L["min"] : 8,
    words: pairs(L["words"]),
    steps: list,
    ...(str(L["intro"]) ? { intro: str(L["intro"]) } : {}),
    ...(gloss.length ? { gloss } : {}),
  };
  const skipped = Object.keys(L).filter(k => !META.has(k) && !used.has(k) && L[k] !== undefined);
  return { lesson, skipped };
}
