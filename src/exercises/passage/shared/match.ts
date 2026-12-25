// Pure: passage text + glossary → paragraphs of words, each word belonging to the unit a tap on it shows.
// Order of precedence: whole sentences, [shown|key] links, the longest glossary unit, then the built-in function words.
import { candidates, places, type Candidate } from "./candidates.ts";
import { DICTIONARY, PLAIN } from "./dictionary.ts";
import { forcedUnits } from "./forced.ts";
import { parseMarkup } from "./markup.ts";
import { buildPatterns, type Pattern } from "./patterns.ts";
import { paragraphsOf, tokenize, wordsOf } from "./tokenize.ts";
import type { Analysis, GlossaryEntry, Para, SentenceEntry, Token, Unit } from "./types.ts";

const known = (key: string): string | undefined => (Object.hasOwn(DICTIONARY, key) ? DICTIONARY[key] : undefined);
export const builtinMeaning = (t: Token): string | undefined => known(t.key) ?? (t.alt ? known(t.alt) : undefined);

/** `plain`: only the words that mean one thing everywhere are built in; the author gives every other one its meaning here */
export interface Options { sentences?: readonly SentenceEntry[] | undefined; plain?: boolean }

interface Context extends Options { glossary: readonly GlossaryEntry[]; patterns: Map<string, Pattern[]> }

/** colour says «this is worth learning»: in an article the author decides, in a lesson's passage every unit of several words */
function unitFor({ glossary, plain }: Context, entry: number, tokens: number[]): Unit {
  const g = glossary[entry] as GlossaryEntry;
  return { label: g.en, ar: g.ar, note: g.note, entry, mark: tokens.length > 1 && (!plain || !!g.mark || !!g.split), tokens };
}

/** longest unit first; at equal length: a meaning given for this very place, then words that stay together, then the earlier one */
const byStrength = (glossary: readonly GlossaryEntry[]) => (a: Candidate, b: Candidate): number =>
  b.tokens.length - a.tokens.length || Number(!!glossary[b.entry]?.in) - Number(!!glossary[a.entry]?.in)
  || Number(a.split) - Number(b.split) || (a.tokens[0] ?? 0) - (b.tokens[0] ?? 0);

/** the units whose `in` is not around them here are dropped */
function inPlace(tokens: Token[], glossary: readonly GlossaryEntry[], found: Candidate[]): Candidate[] {
  const spots = new Map<string, number[][]>();
  return found.filter(c => {
    const around = glossary[c.entry]?.in;
    if (!around) return true;
    if (!spots.has(around)) spots.set(around, places(tokens, wordsOf(around)));
    return spots.get(around)?.some(spot => c.tokens.every(t => spot.includes(t)));
  });
}

function addUnit(para: Para, unit: Unit): void {
  if (unit.tokens.some(i => para.unitOf[i] !== -1)) return;
  const id = para.units.push(unit) - 1;
  for (const i of unit.tokens) para.unitOf[i] = id;
}

function paragraph(raw: string, context: Context, links: string[]): Para {
  const { glossary, patterns, sentences = [], plain } = context;
  const marked = parseMarkup(raw);
  const tokens = tokenize(marked.text);
  const para: Para = { text: marked.text, tokens, units: [], unitOf: tokens.map(() => -1) };
  sentences.forEach((s, sentence) => {
    for (const at of places(tokens, wordsOf(s.en))) addUnit(para, { label: s.en, ar: s.ar, note: s.note, entry: -1, sentence, mark: true, tokens: at });
  });
  const forced = forcedUnits(tokens, marked.links, glossary);
  links.push(...forced.problems);
  if (marked.stray) links.push(`broken link near "${raw.slice(0, 40)}": a link is exactly [shown|glossary en]`);
  for (const f of forced.units) addUnit(para, unitFor(context, f.entry, f.tokens));
  for (const c of inPlace(tokens, glossary, candidates(marked.text, tokens, patterns)).sort(byStrength(glossary))) addUnit(para, unitFor(context, c.entry, c.tokens));
  tokens.forEach((t, i) => {
    const ar = para.unitOf[i] === -1 && (!plain || PLAIN.has(t.key)) ? builtinMeaning(t) : undefined;
    if (ar !== undefined) addUnit(para, { label: plain && t.key !== "i" ? t.key : t.text, ar, entry: -1, mark: false, tokens: [i] });
  });
  return para;
}

export function analyse(text: string, glossary: readonly GlossaryEntry[], options: Options = {}): Analysis {
  const context: Context = { ...options, glossary, patterns: buildPatterns(glossary) };
  const links: string[] = [];
  const paras = paragraphsOf(text).map(p => paragraph(p, context, links));
  const missing = new Map<string, string>();
  const used = new Set<number>(), said = new Set<number>();
  for (const p of paras) {
    p.units.forEach(u => { if (u.sentence === undefined) used.add(u.entry); else said.add(u.sentence); });
    p.tokens.forEach((t, i) => { if (p.unitOf[i] === -1 && !t.number && !missing.has(t.key)) missing.set(t.key, t.text); });
  }
  const unused = glossary.flatMap((_, i) => (used.has(i) ? [] : [i]));
  const lost = (options.sentences ?? []).flatMap((_, i) => (said.has(i) ? [] : [i]));
  return { paras, missing: [...missing.values()], unused, lost, links: [...new Set(links)] };
}
