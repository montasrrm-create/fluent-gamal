// Pure, seeded shuffle for the word tiles: the same sentence always gets the same order (testable, no Math.random),
// and a sentence of 3+ words never starts in the right order.

/** small stable hash of a string, used as the default seed */
export function seedOf(text: string): number {
  let h = 2166136261;
  for (let k = 0; k < text.length; k++) h = Math.imul(h ^ text.charCodeAt(k), 16777619);
  return h >>> 0;
}

/** mulberry32: a tiny deterministic random generator */
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const sameText = (a: string[], b: string[]) => a.join(" ") === b.join(" ");

/** Fisher–Yates with a seed; for 3+ words the result never reads like the original (rotated if it does) */
export function shuffleWords(words: string[], seed: number): string[] {
  const next = random(seed);
  const out = [...words];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j] as string, out[i] as string];
  }
  if (words.length < 3) return out;
  for (let r = 0; r < out.length && sameText(out, words); r++) out.push(out.shift() as string);
  return out;
}
