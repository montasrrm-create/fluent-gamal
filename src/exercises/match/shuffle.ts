// Pure, seeded shuffle for the two columns: the same board always looks the same (testable, no Math.random).
// A copy of the idea in order/shuffle.ts (types never import each other).

/** small stable hash of a string, used as the seed */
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

/** the numbers 0..n-1 in a seeded Fisher–Yates order */
export function shuffledIndices(n: number, seed: number): number[] {
  const next = random(seed);
  const out = Array.from({ length: n }, (_v, k) => k);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [out[i], out[j]] = [out[j] as number, out[i] as number];
  }
  return out;
}

/**
 * the two column orders: English and meanings shuffled separately. If both came out the same (a word would sit
 * next to its own meaning on every row) the meanings are rotated by one, so then no row is already matched.
 */
export function columnOrders(n: number, seed: number): { left: number[]; right: number[] } {
  const left = shuffledIndices(n, seed);
  let right = shuffledIndices(n, seed + 1);
  if (n > 1 && right.join() === left.join()) right = [...right.slice(1), right[0] as number];
  return { left, right };
}
