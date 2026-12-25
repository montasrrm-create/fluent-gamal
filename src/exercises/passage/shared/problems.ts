// Pure: everything wrong with a passage, worded so the author (usually an AI) can fix it all in one round.
// Shared by the lesson schema (kind.ts) and the upload check on the server.
import { analyse } from "./match.ts";
import { brokenPhrasalVerbs } from "./phrasal.ts";
import { keyOf, wordsOf } from "./tokenize.ts";
import type { Analysis, PassageText } from "./types.ts";

export const TEXT_MIN = 300;
export const TEXT_MAX = 8000;
export const GLOSSARY_MAX = 600;
export const UNIT_WORDS = 6;
export const SENTENCES_MAX = 60;
/** an article where most sentences are one unit teaches no words */
export const WHOLE_SHARE = 0.4;
/** fewer coloured expressions than this and the learner takes nothing home */
export const MARKS_MIN = 5;
/** more than this and colour stops meaning «worth learning» */
export const MARKS_SHARE = 0.5;
const LISTED = 120;

export interface Problem { path: (string | number)[]; message: string }

const quoted = (words: string[]): string =>
  words.slice(0, LISTED).map(w => `"${w}"`).join(", ") + (words.length > LISTED ? ` and ${words.length - LISTED} more` : "");

function missingMessage(missing: string[], plain: boolean): string {
  return `${missing.length} words have no meaning: ${quoted(missing)}. Add each one to glossary as {"en": "word", "ar": "المعنى"}. ` +
    `A phrasal verb, idiom or term is ONE entry with its base form, e.g. {"en": "pick up", "ar": "يشيل", "split": true}. ` +
    (plain ? 'Give the meaning the word has HERE; a sentence that only makes sense as a whole goes in "sentences" instead.' : "Basic words (the, is, of, he…) are built in.");
}

/** two entries for one unit */
function duplicates(d: PassageText): Problem[] {
  const seen = new Set<string>();
  return d.glossary.flatMap((g, i): Problem[] => {
    const id = `${wordsOf(g.en).join(" ") || keyOf(g.en)}|${wordsOf(g.in ?? "").join(" ")}`;
    const twice = seen.has(id);
    seen.add(id);
    return twice ? [{ path: ["glossary", i, "en"], message: `duplicate glossary entry "${g.en}" (keep one; if it means two things in this text, give the second one "in": "the words around it there")` }] : [];
  });
}

function unused(d: PassageText, found: Analysis, repeated: Set<unknown>): Problem[] {
  return found.unused.filter(i => !repeated.has(i)).map(i => {
    const g = d.glossary[i], around = g?.in ? ` inside "${g.in}" ("in" must be copied from the text and contain the unit)` : "";
    return { path: ["glossary", i, "en"], message: `"${g?.en ?? ""}" is never found in the text${around}: remove it, or add the exact written form in "forms" ` +
      `(if its words are apart, set "split": true or link them [shown|en]). A word that is only inside a longer unit or a whole sentence needs no entry` };
  });
}

function sentenceProblems(d: PassageText, found: Analysis): Problem[] {
  return found.lost.map(i => ({ path: ["sentences", i, "en"],
    message: `"${d.sentences?.[i]?.en ?? ""}" is not in the text word for word (or it overlaps another sentence): copy it exactly as written, inside one paragraph` }));
}
/** colour is for what is worth learning: enough of it, and not everywhere */
function colourProblems(found: Analysis): Problem[] {
  const units = found.paras.flatMap(p => p.units), marked = units.filter(u => u.mark), words = marked.reduce((n, u) => n + u.tokens.length, 0);
  const share = words / Math.max(1, found.paras.reduce((n, p) => n + p.tokens.length, 0)), different = new Set(marked.map(u => u.label)).size;
  const how = '"mark": true colours an entry of several words in the text (split phrasal verbs and whole sentences are always coloured). Mark only expressions the learner should take home: phrasal verbs, idioms, collocations. ' +
    'Names and ordinary word groups ("Most people", "a lot of", "on the floor") stay unmarked: they still show their meaning when tapped';
  return [
    ...(different < MARKS_MIN ? [{ path: ["glossary"], message: `only ${different} coloured expressions (at least ${MARKS_MIN}). ${how}` }] : []),
    ...(share > MARKS_SHARE ? [{ path: ["glossary"], message: `${Math.round(share * 100)}% of the words are coloured (at most ${MARKS_SHARE * 100}%). ${how}` }] : []),
  ];
}
/** what an article must also get right: no phrasal verb cut into words, and most of the text still word by word */
function plainProblems(found: Analysis): Problem[] {
  const broken = brokenPhrasalVerbs(found), all = found.paras.flatMap(p => p.unitOf.map(u => p.units[u]?.sentence !== undefined));
  const share = all.filter(Boolean).length / Math.max(1, all.length);
  return [
    ...(broken.length ? [{ path: ["glossary"], message: `phrasal verbs cut into separate words: ${quoted(broken)}. A tap on either part must show the whole verb: ` +
      `give each ONE entry, e.g. {"en": "turn off", "ar": "يقفل", "split": true} ("split" when an object sits inside: "turn it off"), and keep the single words only if they also appear alone` }] : []),
    ...(share > WHOLE_SHARE ? [{ path: ["sentences"], message: `${Math.round(share * 100)}% of the words are inside whole sentences (at most ${WHOLE_SHARE * 100}%): ` +
      "keep only the ones whose real meaning is lost word by word, and give the words of the others their own entries" }] : []),
  ];
}

/** `plain`: an article, where the author gives every word its meaning in this text (match.ts) */
export function passageProblems(d: PassageText, { plain = false }: { plain?: boolean } = {}): Problem[] {
  const found = analyse(d.text, d.glossary, { sentences: d.sentences, plain });
  const twice = duplicates(d);
  const long = d.glossary.flatMap((g, i): Problem[] => {
    const n = wordsOf(g.en).length;
    return n >= 1 && n <= UNIT_WORDS ? [] : [{ path: ["glossary", i, "en"], message: `"${g.en}" must be 1 to ${UNIT_WORDS} words` }];
  });
  return [
    ...found.links.map(message => ({ path: ["text"], message })),
    ...(found.missing.length ? [{ path: ["glossary"], message: missingMessage(found.missing, plain) }] : []),
    ...sentenceProblems(d, found),
    ...(plain ? [...plainProblems(found), ...colourProblems(found)] : []),
    ...twice,
    ...long,
    ...unused(d, found, new Set(twice.map(p => p.path[1]))),
  ];
}
