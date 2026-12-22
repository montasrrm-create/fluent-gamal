// A round left in the middle, so coming back continues at the same question with the same score. Items are kept by
// key ("unit:index"); one that no longer exists (the unit was edited) is dropped. Anything unreadable = a new round.
import { z } from "zod";
import { keyOf, type PoolItem, type Round } from "./round";

const Saved = z.object({
  queue: z.array(z.string()).min(1), done: z.number(), firstTry: z.number(), combo: z.number(), bestCombo: z.number(),
  points: z.number(), seen: z.array(z.string()), cameBack: z.array(z.string()),
});

/** one name per set of units and length: the unit's own page, a mix and a lesson's step do not disturb each other */
export const roundName = (pool: PoolItem[], questions: number): string => `${[...new Set(pool.map(q => q.unit.id))].sort().join(",")}:${questions}`;

export const packRound = (r: Round): z.infer<typeof Saved> => ({ ...r, queue: r.queue.map(keyOf) });

export function unpackRound(saved: unknown, pool: PoolItem[]): Round | null {
  const r = Saved.safeParse(saved);
  if (!r.success || !r.data.done) return null;
  const byKey = new Map(pool.map(q => [keyOf(q), q])), queue = r.data.queue.flatMap(k => byKey.get(k) ?? []);
  return queue.length ? { ...r.data, queue, total: r.data.done + queue.length } : null;
}
