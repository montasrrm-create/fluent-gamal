// Celebrations are earned anywhere and shown at a calm moment (page load, lesson end, round end), never mid-question.
// The queue is kept on this device only (not in the synced progress).
import type { Store } from "../contracts";
import { checkMilestones, prepare, type Celebration, type Checked } from "./milestones";
import type { Progress } from "./progress";
import type { State } from "./state";

const KEY = "fluent_celq", KEEP = 6;

export interface Celebrations {
  /** apply a milestone rule and queue what it earned */
  apply(rule: (s: State) => Checked): void;
  /** take the next one to show, or null */
  next(): Celebration | null;
}

const isCelebration = (x: unknown): x is Celebration => typeof x === "object" && x !== null && "title" in x && "line" in x;

export function createCelebrations({ progress, store }: { progress: Progress; store: Store }): Celebrations {
  const read = (): Celebration[] => { const q = store.read(KEY); return Array.isArray(q) ? q.filter(isCelebration) : []; };
  const apply = (rule: (s: State) => Checked) => {
    let earned: Celebration[] = [];
    progress.update(s => { const c = rule(s); earned = c.earned; return c.state; });
    if (earned.length) store.write(KEY, [...read(), ...earned].slice(-KEEP));
  };
  let xp = progress.get().xp;
  progress.update(s => prepare(s, progress.today()));
  progress.subscribe(s => {
    if (s.xp === xp) return;
    const more = s.xp > xp;
    xp = s.xp;
    if (more) apply(st => checkMilestones(st, progress.today()));
  });
  return {
    apply,
    next() {
      const [first, ...rest] = read();
      if (!first) return null;
      store.write(KEY, rest);
      return first;
    },
  };
}
