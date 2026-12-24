// Old-format lesson → this step's data. Pure; undefined when there is nothing to convert.
// The old match had no field of its own: it is built from `words: [english, meaning, example?, why?][]`
// (6 random words, "6 pairs fit one phone screen"). Here: the first 6 usable words, in the lesson's order
// (the board is shuffled when played). Repeated words or meanings are skipped (a board needs unique pairs).
import type { MatchData } from "./kind";

const MAX = 6;
const MIN = 4;
type Pair = [string, string, string?];

function toPair(w: unknown): Pair | undefined {
  if (!Array.isArray(w)) return undefined;
  const [en, ar, , why] = w as unknown[];
  if (typeof en !== "string" || typeof ar !== "string") return undefined;
  const e = en.trim().replace(/\s+/g, " "), a = ar.trim().replace(/\s+/g, " ");
  return e && a && e.toLowerCase() !== a.toLowerCase() ? (typeof why === "string" && why.trim() ? [e, a, why.trim()] : [e, a]) : undefined;
}

export function fromLegacy(L: Record<string, unknown>): MatchData | undefined {
  if (!Array.isArray(L.words)) return undefined;
  const pairs: Pair[] = [];
  const seen = new Set<string>();
  for (const p of L.words.map(toPair)) {
    if (!p || pairs.length >= MAX) continue;
    const keys = [`en:${p[0].toLowerCase()}`, `ar:${p[1].toLowerCase()}`];
    if (keys.some(k => seen.has(k))) continue;
    keys.forEach(k => seen.add(k));
    pairs.push(p);
  }
  return pairs.length >= MIN ? { pairs } : undefined;
}
