// Pure: every place in one paragraph where a glossary pattern could be, together or split by a short object.
import type { Pattern } from "./patterns.ts";
import type { Token } from "./types.ts";

export interface Candidate { entry: number; tokens: number[]; split: boolean }

export const MAX_OBJECT = 4;
/** a "object" containing one of these is a different clause: "turn to the left on Monday" is not "turn on" */
const BARRIERS = new Set(("to in on at of for with from by into and or but so that which who when if because while " +
  "is are was were be been will would can could should must may might").split(" "));

export const isToken = (t: Token | undefined, word: string): boolean => t !== undefined && (t.key === word || t.alt === word);

/** only spaces or a hyphen between two neighbours: punctuation ends a unit */
export const joined = (text: string, a: Token, b: Token): boolean => /^[\s-]+$/.test(text.slice(a.end, b.start));

/** token indexes of `words` starting at `at`, with no punctuation between, or undefined */
function run(text: string, tokens: Token[], at: number, words: string[]): number[] | undefined {
  const out: number[] = [];
  for (let k = 0; k < words.length; k++) {
    const t = tokens[at + k], before = tokens[at + k - 1];
    if (!isToken(t, words[k] ?? "")) return undefined;
    if (k > 0 && !joined(text, before as Token, t as Token)) return undefined;
    out.push(at + k);
  }
  return out;
}

/** "pick [the red box] up": the first word, 1 to 4 words of one object, then the rest */
function splitRun(text: string, tokens: Token[], at: number, words: string[]): number[] | undefined {
  for (let gap = 1; gap <= MAX_OBJECT; gap++) {
    const inside = tokens[at + gap], next = tokens[at + gap + 1];
    if (!inside || !next || BARRIERS.has(inside.key) || !joined(text, tokens[at + gap - 1] as Token, inside)) return undefined;
    if (!joined(text, inside, next)) return undefined;
    const rest = run(text, tokens, at + gap + 1, words.slice(1));
    if (rest) return [at, ...rest];
  }
  return undefined;
}

/** every place these words stand one after another, whatever punctuation is between them (a sentence, a piece of the text) */
export function places(tokens: Token[], words: string[]): number[][] {
  if (!words.length) return [];
  return tokens.flatMap((_, at) => (words.every((w, k) => tokens[at + k]?.key === w) ? [words.map((_w, k) => at + k)] : []));
}

export function candidates(text: string, tokens: Token[], patterns: Map<string, Pattern[]>): Candidate[] {
  return tokens.flatMap((t, at) => {
    const list = [...(patterns.get(t.key) ?? []), ...(t.alt ? patterns.get(t.alt) ?? [] : [])];
    return list.flatMap((p): Candidate[] => {
      const together = run(text, tokens, at, p.words);
      if (together) return [{ entry: p.entry, tokens: together, split: false }];
      const apart = p.split ? splitRun(text, tokens, at, p.words) : undefined;
      return apart ? [{ entry: p.entry, tokens: apart, split: true }] : [];
    });
  });
}
