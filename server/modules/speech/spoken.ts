// Every English text a learner can hear in an uploaded item, from its stored form. The voice job records these ahead of time.
// (The website knows the same per exercise type, `says` in kind.ts; spoken.test.ts there checks that nothing is missing here.)
import { SAME_EVERYWHERE } from "../authoring/index.ts";

type Item = Record<string, unknown>;
const list = (v: unknown): unknown[] => Array.isArray(v) ? v : [];
const part = (v: unknown, i: number): unknown => list(v)[i];
/** a sentence stored as "text", ["text", …] or {en: "text"} */
const english = (v: unknown): unknown => Array.isArray(v) ? v[0] : v && typeof v === "object" ? (v as Item)["en"] : v;
const at = (v: unknown, key: string): unknown => (v as Item | null | undefined)?.[key];

/** "I {have sent} it." → "I have sent it."; "We ___ milk" + "need" → "We need milk" */
const filled = (sentence: unknown, answer?: unknown): string =>
  String(sentence ?? "").replace(/_{3,}/, () => String(answer ?? "")).replace(/\{([^}]*)\}/g, "$1");

/** read aloud paragraph by paragraph (a line break inside one is only a space), numbered steps one by one */
const paragraphs = (v: unknown): string[] => typeof v !== "string" ? [] : v.split(/\n\s*\n/)
  .map(p => p.trim().replace(/\s*\n\s*/g, " "))
  .flatMap(p => /(?:^|\s)1\. .*\s2\. /.test(p) ? p.split(/\s+(?=\d{1,2}\. ["“[]?[A-Z])/) : [p]);

const ofLesson = (d: Item): unknown[] => [
  at(d["story"], "title"), ...paragraphs(at(d["story"], "text")), at(d["passage"], "title"), ...paragraphs(at(d["passage"], "text")),
  ...list(d["words"]).flatMap(w => [part(w, 0), part(w, 2)]), ...list(d["gloss"]).map(english), ...list(at(d["passage"], "glossary")).map(english), ...list(at(d["passage"], "sentences")).map(english),
  ...list(at(d["note"], "ex")).map(english), ...list(d["shadow"]).map(english), ...list(d["order"]).map(english), ...list(d["translate"]).map(english),
  ...list(d["gaps"]).map(g => filled(part(g, 0), part(g, 1))),
];
const ofArticle = (d: Item): unknown[] => [d["title"], ...paragraphs(d["text"]), ...list(d["glossary"]).map(english), ...list(d["sentences"]).map(english),
  ...[...SAME_EVERYWHERE].map(w => w === "i" ? "I" : w)];
const ofUnit = (d: Item): unknown[] => [...list(d["ex"]).map(english), ...list(d["items"]).map(i => filled(part(i, 0)))];

export function spokenTexts(kind: string, data: unknown): string[] {
  if (kind === "lab") return [];                                   // read, never heard
  const all = (kind === "lesson" ? ofLesson : kind === "article" ? ofArticle : ofUnit)(data as Item);
  return [...new Set(all.filter((t): t is string => typeof t === "string" && /[A-Za-z]/.test(t)))];
}
