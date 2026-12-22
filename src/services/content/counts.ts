// How many practice items each uploaded lesson has, learnt when it is opened on this device (its card has no counts).
import type { Store } from "../contracts";

const KEY = "fv-prac-n";
export type Counts = Record<string, Record<string, number>>;

export function readCounts(store: Store): Counts {
  const v = store.read(KEY);
  return v && typeof v === "object" ? (v as Counts) : {};
}
export const saveCounts = (store: Store, id: string, counts: Record<string, number>): void => { store.write(KEY, { ...readCounts(store), [id]: counts }); };
