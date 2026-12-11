// The learner's progress for the whole app: read once from the Store, changed only through update(),
// saved on every change under the old app's key, so the old and new app share one copy.
import type { Store } from "../contracts";
import { parseState, STORAGE_KEY, type State } from "./state";
import { addXP, localDate, pruneGone, recordMistake, saveForLater, type MistakePayload } from "./rules";

/** the player's Outcome (src/exercises/_player/outcome.ts), described here so services never import exercises */
export type OutcomeLike =
  | { kind: "solved"; firstTry: boolean; points: number }
  | { kind: "mistake"; points: number }
  | { kind: "later"; points: number }
  | { kind: "done"; points: number };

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
  /** one finished item: points, plus «غلطاتك» / «سبتها لبعدين» under key "L:<lessonId>:<itemKey>" (old key format) */
  applyOutcome(lessonId: string, itemKey: string, outcome: OutcomeLike, payload?: MistakePayload): void;
  /** today's "YYYY-MM-DD" in the learner's local time */
  today(): string;
}

export interface ProgressDeps { store: Store; now: () => number }

/** the rule an outcome means; null when it changes nothing */
export function outcomeRule(key: string, o: OutcomeLike, payload: MistakePayload | undefined, at: { now: number; today: string }) {
  const points = (s: State) => (o.points > 0 ? addXP(s, o.points, at.today) : s);
  if (o.kind === "mistake") return (s: State) => points(recordMistake(s, key, payload, at.now));
  if (o.kind === "later") return (s: State) => saveForLater(s, key, payload, at.now);
  return o.points > 0 ? points : null;
}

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
    applyOutcome(lessonId, itemKey, outcome, payload) {
      const rule = outcomeRule(`L:${lessonId}:${itemKey}`, outcome, payload, { now: now(), today: today() });
      if (rule) update(rule);
    },
    today,
  };
}
