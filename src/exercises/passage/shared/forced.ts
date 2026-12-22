// Pure: the [shown|key] links of one paragraph → units. Links of one key add up until the key's words are covered.
import type { Link } from "./markup.ts";
import { wordsOf, keyOf } from "./tokenize.ts";
import type { GlossaryEntry, Token } from "./types.ts";

export interface Forced { entry: number; tokens: number[] }

export function forcedUnits(tokens: Token[], links: Link[], glossary: readonly GlossaryEntry[]): { units: Forced[]; problems: string[] } {
  const units: Forced[] = [], problems: string[] = [];
  const open = new Map<number, Forced>();
  for (const link of links) {
    const entry = glossary.findIndex(g => keyOf(g.en.trim()) === keyOf(link.key));
    const inside = tokens.flatMap((t, i) => (t.start >= link.start && t.end <= link.end ? [i] : []));
    if (entry < 0 || !inside.length) {
      problems.push(entry < 0 ? `the link to "${link.key}" matches no glossary "en" (write [shown|exact glossary en])` : `a link to "${link.key}" shows no word`);
      continue;
    }
    const need = wordsOf(glossary[entry]?.en ?? "").length;
    let unit = open.get(entry);
    if (!unit) units.push(unit = { entry, tokens: [] });
    unit.tokens.push(...inside);
    if (unit.tokens.length >= need) open.delete(entry); else open.set(entry, unit);
  }
  for (const entry of open.keys()) {
    const en = glossary[entry]?.en ?? "";
    problems.push(`the links to "${en}" cover only part of it: link every word of it, e.g. [picked|pick up] it [up|pick up]`);
  }
  return { units, problems };
}
