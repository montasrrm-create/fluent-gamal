// Random order and random picks. `rnd` can be injected, so rules that use it stay testable.
export type Rnd = () => number;

export function shuffle<T>(list: readonly T[], rnd: Rnd = Math.random): T[] {
  return list.map(x => [rnd(), x] as const).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}

export const pickOne = <T,>(list: readonly T[], rnd: Rnd = Math.random): T | undefined => list[Math.floor(rnd() * list.length)];
