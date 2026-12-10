// Compare what the learner wrote or said with a reference sentence, word by word (longest common subsequence).
// Used by translate (no AI: show the reference and what differs) and shadow (score of what was said).
import { spellNumbers } from "./numbers";

/** contractions in full ("don't" = "do not"); "'s" stays (is / has / possessive) */
const expandContractions = (s: string) => s
  .replace(/\bwon't\b/g, "will not").replace(/\bcan't\b/g, "can not").replace(/\bcannot\b/g, "can not")
  .replace(/\bshan't\b/g, "shall not").replace(/n't\b/g, " not").replace(/'re\b/g, " are").replace(/'ve\b/g, " have")
  .replace(/'ll\b/g, " will").replace(/'d\b/g, " would").replace(/\bi'm\b/g, "i am");

/** lowercase words with numbers spelled out and contractions expanded */
export const words = (s: string): string[] =>
  expandContractions(spellNumbers(s.toLowerCase()).replace(/[‘’']/g, "'"))
    .replace(/[^a-z0-9' ]+/g, " ").split(/\s+/).filter(Boolean);

export interface WordMatch { word: string; hit: boolean }
export interface Comparison {
  /** 0..100: share of the reference that was matched, penalising extra words */
  score: number;
  /** every reference word, marked hit (said/written) or missed */
  reference: WordMatch[];
}

function lcsHits(T: string[], A: string[]): Set<number> {
  const dp = Array.from({ length: T.length + 1 }, () => new Array<number>(A.length + 1).fill(0));
  const at = (i: number, j: number) => dp[i]?.[j] ?? 0;
  for (let i = 1; i <= T.length; i++) for (let j = 1; j <= A.length; j++)
    (dp[i] as number[])[j] = T[i - 1] === A[j - 1] ? at(i - 1, j - 1) + 1 : Math.max(at(i - 1, j), at(i, j - 1));
  const hit = new Set<number>();
  let i = T.length, j = A.length;
  while (i > 0 && j > 0) {
    if (T[i - 1] === A[j - 1]) { hit.add(i - 1); i--; j--; } else if (at(i - 1, j) >= at(i, j - 1)) i--; else j--;
  }
  return hit;
}

export function compareSentences(reference: string, answer: string): Comparison {
  const T = words(reference), A = words(answer);
  const hit = lcsHits(T, A);
  const score = T.length ? Math.min(100, Math.round((hit.size / Math.max(T.length, A.length * 0.9)) * 100)) : 0;
  return { score, reference: T.map((word, k) => ({ word, hit: hit.has(k) })) };
}
