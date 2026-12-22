// Pure: everything wrong with a passage, worded so the author (usually an AI) can fix it all in one round.
// Shared by the lesson schema (kind.ts) and the upload check on the server.
import { analyse } from "./match.ts";
import { keyOf, wordsOf } from "./tokenize.ts";
import type { Analysis, PassageText } from "./types.ts";

export const TEXT_MIN = 300;
export const TEXT_MAX = 8000;
export const GLOSSARY_MAX = 600;
export const UNIT_WORDS = 6;
const LISTED = 120;

export interface Problem { path: (string | number)[]; message: string }

const quoted = (words: string[]): string =>
  words.slice(0, LISTED).map(w => `"${w}"`).join(", ") + (words.length > LISTED ? ` and ${words.length - LISTED} more` : "");

function missingMessage(missing: string[]): string {
  return `${missing.length} words have no meaning: ${quoted(missing)}. Add each one to glossary as {"en": "word", "ar": "المعنى"}. ` +
    `A phrasal verb, idiom or term is ONE entry with its base form, e.g. {"en": "pick up", "ar": "يشيل", "split": true}. ` +
    "Basic words (the, is, of, he…) are built in.";
}

/** two entries for one unit */
function duplicates(d: PassageText): Problem[] {
  const seen = new Set<string>();
  return d.glossary.flatMap((g, i): Problem[] => {
    const id = wordsOf(g.en).join(" ") || keyOf(g.en);
    const twice = seen.has(id);
    seen.add(id);
    return twice ? [{ path: ["glossary", i, "en"], message: `duplicate glossary entry "${g.en}" (keep one)` }] : [];
  });
}

function unused(d: PassageText, found: Analysis, repeated: Set<unknown>): Problem[] {
  return found.unused.filter(i => !repeated.has(i)).map(i => ({
    path: ["glossary", i, "en"],
    message: `"${d.glossary[i]?.en ?? ""}" is never found in the text: remove it, or add the exact written form in "forms" ` +
      `(if its words are apart, set "split": true or link them [shown|en])`,
  }));
}

export function passageProblems(d: PassageText): Problem[] {
  const found = analyse(d.text, d.glossary);
  const twice = duplicates(d);
  const long = d.glossary.flatMap((g, i): Problem[] => {
    const n = wordsOf(g.en).length;
    return n >= 1 && n <= UNIT_WORDS ? [] : [{ path: ["glossary", i, "en"], message: `"${g.en}" must be 1 to ${UNIT_WORDS} words` }];
  });
  return [
    ...found.links.map(message => ({ path: ["text"], message })),
    ...(found.missing.length ? [{ path: ["glossary"], message: missingMessage(found.missing) }] : []),
    ...twice,
    ...long,
    ...unused(d, found, new Set(twice.map(p => p.path[1]))),
  ];
}
