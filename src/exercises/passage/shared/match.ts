// Pure: passage text + glossary → paragraphs of words, each word belonging to the unit a tap on it shows.
// Order of precedence: [shown|key] links, then the longest glossary unit, then the built-in function words.
import { candidates, type Candidate } from "./candidates.ts";
import { DICTIONARY } from "./dictionary.ts";
import { forcedUnits } from "./forced.ts";
import { parseMarkup } from "./markup.ts";
import { buildPatterns, type Pattern } from "./patterns.ts";
import { paragraphsOf, tokenize } from "./tokenize.ts";
import type { Analysis, GlossaryEntry, Para, Token, Unit } from "./types.ts";

const known = (key: string): string | undefined => (Object.hasOwn(DICTIONARY, key) ? DICTIONARY[key] : undefined);
export const builtinMeaning = (t: Token): string | undefined => known(t.key) ?? (t.alt ? known(t.alt) : undefined);

function unitFor(glossary: readonly GlossaryEntry[], entry: number, tokens: number[]): Unit {
  const g = glossary[entry] as GlossaryEntry;
  return { label: g.en, ar: g.ar, note: g.note, entry, tokens };
}

/** longest unit first; at equal length, words that stay together beat split ones, then the earlier one */
const byStrength = (a: Candidate, b: Candidate): number =>
  b.tokens.length - a.tokens.length || Number(a.split) - Number(b.split) || (a.tokens[0] ?? 0) - (b.tokens[0] ?? 0);

function addUnit(para: Para, unit: Unit): void {
  if (unit.tokens.some(i => para.unitOf[i] !== -1)) return;
  const id = para.units.push(unit) - 1;
  for (const i of unit.tokens) para.unitOf[i] = id;
}

interface Context { glossary: readonly GlossaryEntry[]; patterns: Map<string, Pattern[]> }

function paragraph(raw: string, { glossary, patterns }: Context, links: string[]): Para {
  const marked = parseMarkup(raw);
  const tokens = tokenize(marked.text);
  const para: Para = { text: marked.text, tokens, units: [], unitOf: tokens.map(() => -1) };
  const forced = forcedUnits(tokens, marked.links, glossary);
  links.push(...forced.problems);
  if (marked.stray) links.push(`broken link near "${raw.slice(0, 40)}": a link is exactly [shown|glossary en]`);
  for (const f of forced.units) addUnit(para, unitFor(glossary, f.entry, f.tokens));
  for (const c of candidates(marked.text, tokens, patterns).sort(byStrength)) addUnit(para, unitFor(glossary, c.entry, c.tokens));
  tokens.forEach((t, i) => {
    const ar = para.unitOf[i] === -1 ? builtinMeaning(t) : undefined;
    if (ar !== undefined) addUnit(para, { label: t.text, ar, entry: -1, tokens: [i] });
  });
  return para;
}

export function analyse(text: string, glossary: readonly GlossaryEntry[]): Analysis {
  const context: Context = { glossary, patterns: buildPatterns(glossary) };
  const links: string[] = [];
  const paras = paragraphsOf(text).map(p => paragraph(p, context, links));
  const missing = new Map<string, string>();
  const used = new Set<number>();
  for (const p of paras) {
    p.units.forEach(u => used.add(u.entry));
    p.tokens.forEach((t, i) => { if (p.unitOf[i] === -1 && !t.number && !missing.has(t.key)) missing.set(t.key, t.text); });
  }
  const unused = glossary.flatMap((_, i) => (used.has(i) ? [] : [i]));
  return { paras, missing: [...missing.values()], unused, links: [...new Set(links)] };
}
