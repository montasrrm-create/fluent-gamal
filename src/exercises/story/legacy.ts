// Pure: an OLD lesson object (data/*.js, lessons uploaded before the rebuild) → this step's data.
// Old shape: story {title, text}; words [[en, ar, example?], …] (practised); gloss [[en, ar], …] (shown only).
// The glossary keeps only the terms the story links, in the order they first appear, so the schema's
// "every glossary entry is linked" rule holds. A link to an unknown word loses its brackets (plain text).
import { linkedKeys, termKey } from "./parse";
import type { StoryData } from "./kind";

type Term = [string, string];

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** [en, ar, …] pairs from an old list, skipping anything malformed */
function pairs(v: unknown): Term[] {
  if (!Array.isArray(v)) return [];
  return v.flatMap((x: unknown): Term[] =>
    Array.isArray(x) && typeof x[0] === "string" && typeof x[1] === "string" ? [[x[0].trim(), x[1].trim()]] : []);
}

/** drop the brackets of links whose key the old lesson does not define */
const unlinkUnknown = (text: string, known: Map<string, Term>): string =>
  text.replace(/\[([^\]|[]+)(?:\|([^\]|[]+))?\]/g, (m, shown: string, key: string | undefined) =>
    (known.has(termKey(key ?? shown)) ? m : shown));

export function fromLegacy(L: Record<string, unknown>): StoryData | undefined {
  const s = L.story;
  if (!isRecord(s) || typeof s.title !== "string" || typeof s.text !== "string") return undefined;
  const known = new Map<string, Term>();
  // lesson words win over gloss when an old lesson (wrongly) has both
  for (const t of [...pairs(L.gloss), ...pairs(L.words)]) known.set(termKey(t[0]), t);
  const text = unlinkUnknown(s.text.replace(/\r\n?/g, "\n").trim(), known);
  const glossary = linkedKeys(text).flatMap(k => {
    const t = known.get(k);
    return t ? [t] : [];
  });
  return { title: s.title.trim(), text, glossary };
}
