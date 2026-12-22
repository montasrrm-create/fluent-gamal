// Pure: the glossary → every word sequence that stands for each entry.
import { inflections, plural } from "./inflect.ts";
import { wordsOf } from "./tokenize.ts";
import type { GlossaryEntry } from "./types.ts";

export interface Pattern { entry: number; words: string[]; split: boolean }

/** the first word takes every verb/noun form; the last word of a longer unit only the plural ("pull requests") */
function variants(words: string[]): string[][] {
  const [first = "", ...rest] = words;
  const out = inflections(first).map(f => [f, ...rest]);
  const last = rest.at(-1);
  if (last !== undefined) for (const p of plural(last)) out.push([...words.slice(0, -1), p]);
  return out;
}

/** all patterns, grouped by their first word */
export function buildPatterns(glossary: readonly GlossaryEntry[]): Map<string, Pattern[]> {
  const byFirst = new Map<string, Pattern[]>();
  const seen = new Set<string>();
  const add = (entry: number, words: string[], split: boolean) => {
    const [first] = words, id = `${entry} ${words.join(" ")}`;
    if (first === undefined || seen.has(id)) return;
    seen.add(id);
    const list = byFirst.get(first) ?? [];
    list.push({ entry, words, split: split && words.length > 1 });
    byFirst.set(first, list);
  };
  // the written forms first: an entry's own words win over another entry's inflection of the same spelling
  glossary.forEach((g, i) => {
    add(i, wordsOf(g.en), g.split === true);
    for (const f of g.forms ?? []) add(i, wordsOf(f), g.split === true);
  });
  glossary.forEach((g, i) => { for (const words of variants(wordsOf(g.en))) add(i, words, g.split === true); });
  return byFirst;
}
