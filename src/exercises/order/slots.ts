// Pure answer-line moves. The line is a list of slots holding tile indices; taking a word out of the middle
// leaves a hole (null) so the words around it stay where the learner put them, and the next tap fills the
// first hole. Holes at the end are dropped.
export type Slots = (number | null)[];

export function placeTile(slots: Slots, tile: number): Slots {
  const hole = slots.indexOf(null);
  if (hole < 0) return [...slots, tile];
  return slots.map((s, k) => (k === hole ? tile : s));
}

export function removeTile(slots: Slots, tile: number): Slots {
  const out = slots.map(s => (s === tile ? null : s));
  while (out.length && out[out.length - 1] === null) out.pop();
  return out;
}

/** every tile placed, no holes: ready to check */
export const isFull = (slots: Slots, count: number): slots is number[] =>
  slots.length === count && !slots.includes(null);
