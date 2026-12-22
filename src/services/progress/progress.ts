// The learner's progress for the whole app: read once from the Store, changed only through update(),
// saved on every change under the old app's key, so the old and new app share one copy.
import type { Store } from "../contracts";
import { parseState, STORAGE_KEY, type State } from "./state";
import { localDate, pruneGone } from "./rules";

export type Listener = (s: State) => void;

export interface Progress {
  get(): State;
  /** apply a rule (state → new state), save it, tell the listeners */
  update(fn: (s: State) => State): void;
  /** → unsubscribe */
  subscribe(listener: Listener): () => void;
  /** changed since the last markSynced(): the cloud sync has something to send */
  readonly dirty: boolean;
  markSynced(): void;
  /** today's "YYYY-MM-DD" in the learner's local time */
  today(): string;
}

export interface ProgressDeps { store: Store; now: () => number }

export function createProgress({ store, now }: ProgressDeps): Progress {
  const loaded = parseState(store.read(STORAGE_KEY));
  let state = pruneGone(loaded, now());
  if (state !== loaded) store.write(STORAGE_KEY, state);
  let dirty = false;
  const listeners = new Set<Listener>();
  const today = () => localDate(now());

  const update = (fn: (s: State) => State) => {
    const next = fn(state);
    if (next === state) return;
    state = next;
    dirty = true;
    store.write(STORAGE_KEY, state);
    listeners.forEach(l => l(state));
  };

  return {
    get: () => state,
    update,
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    get dirty() { return dirty; },
    markSynced() { dirty = false; },
    today,
  };
}
