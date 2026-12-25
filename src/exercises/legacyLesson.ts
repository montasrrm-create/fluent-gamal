// A lesson in the authoring format (content/, uploads over MCP) → a lesson in the new format.
// Each part goes through its type's own converter (legacy.gen.ts); the order is the lesson's fixed order.
// Parts with no converter yet are listed in `skipped`, never silently lost: the conversion tool reports them.
import type { Lesson } from "@schema/lesson";
import { FROM_LEGACY } from "./legacy.gen";

/** old lesson.js order; "match" is built from the words, right after them */
export const LEGACY_ORDER = ["story", "passage", "clips", "skill", "note", "words", "match", "gaps", "quiz", "order", "translate", "shadow", "mission"] as const;

/** old fields that are steps, by the type that converts them (match has no field of its own) */
const FIELD: Record<string, string> = { match: "words" };
/** old fields that are lesson metadata, not steps */
const META = new Set(["id", "level", "lvl", "ar", "min", "intro", "words", "gloss", "drill"]);

/** built-in lessons practise the unit that fits them (uploaded ones name theirs in `drill`) */
const BUILT_IN_DRILL: Record<string, string> = {
  "hp-01": "g-phr", "hp-02": "g-pres", "hp-03": "g-if3", "hp-04": "g-pass", "st-01": "g-quant", "st-02": "g-if1",
  "st-03": "g-pp", "st-04": "g-since", "br-01": "g-should", "br-02": "g-too", "br-03": "g-comp", "br-04": "g-rep",
  "ps-01": "g-rel", "ps-02": "g-used", "ps-03": "g-deduce", "ps-04": "g-link", "ai-01": "g-art", "ai-02": "g-ger",
  "ai-03": "g-pass", "ai-04": "g-fut", "cm-01": "g-q", "cm-02": "g-if2", "cm-03": "g-past", "cm-04": "g-prep",
};

export interface Converted { lesson: Lesson; skipped: string[] }

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const pairs = (v: unknown): [string, string][] => (Array.isArray(v) ? v : []).flatMap((x: unknown): [string, string][] =>
  Array.isArray(x) && typeof x[0] === "string" && typeof x[1] === "string" ? [[x[0].trim(), x[1].trim()]] : []);

/** [en, ar, example?]; an example with Arabic in it is not a sentence to say, so it is dropped */
const wordsOf = (v: unknown): Lesson["words"] => (Array.isArray(v) ? v : []).flatMap((x: unknown): Lesson["words"] => {
  const [p] = pairs([x]);
  if (!p) return [];
  const ex = str((x as unknown[])[2]);
  return [ex && !/[\u0600-\u06FF]/.test(ex) ? [p[0], p[1], ex] : p];
});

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
  const drill = str(L["drill"]) || BUILT_IN_DRILL[id];
  const lesson: Lesson = {
    id,
    track: id.split("-")[0] ?? id,
    lvl: (str(L["lvl"]) || str(L["level"])).replace(/\+$/, "") as Lesson["lvl"],
    title: str(L["ar"]),
    minutes: typeof L["min"] === "number" ? L["min"] : 8,
    words: wordsOf(L["words"]),
    steps: list,
    ...(str(L["intro"]) ? { intro: str(L["intro"]) } : {}),
    ...(drill ? { drill } : {}),
    ...(gloss.length ? { gloss } : {}),
  };
  const skipped = Object.keys(L).filter(k => !META.has(k) && !used.has(k) && L[k] !== undefined);
  return { lesson, skipped };
}
