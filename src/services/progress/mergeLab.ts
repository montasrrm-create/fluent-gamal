// Labs on two devices: the union of the answers of the same run. The server has the same rules
// (server/modules/progress/mergeLab.ts); lab.test.ts compares them.
export interface LabAnswerLike { at?: number; end?: number }
type Answers = Record<string, LabAnswerLike>;
export interface LabLike { at?: number; run?: number; step?: number; a?: Answers; done?: string; best?: number }

/** one answer on two devices: a finished one is never replaced by an unfinished one; otherwise the last change */
const answer = (x: LabAnswerLike, y: LabAnswerLike): LabAnswerLike =>
  Boolean(x.end) !== Boolean(y.end) ? (x.end ? x : y) : (x.at ?? 0) >= (y.at ?? 0) ? x : y;

const mergeAnswers = (win: Answers = {}, other: Answers = {}): Answers => {
  const out = { ...other };
  for (const [key, v] of Object.entries(win)) { const old = out[key]; out[key] = old ? answer(v, old) : v; }
  return out;
};
const runOf = (l: LabLike): number => l.run ?? 1;
/** a later run wins over anything saved in an earlier one */
const wins = (x: LabLike, y: LabLike): boolean => runOf(x) === runOf(y) ? (x.at ?? 0) >= (y.at ?? 0) : runOf(x) > runOf(y);
const earlier = (x?: string, y?: string): string | undefined => !x || !y ? x ?? y : x < y ? x : y;

function mergeOne(x: LabLike, y: LabLike): LabLike {
  const [win, other] = wins(x, y) ? [x, y] : [y, x], out: LabLike = { ...win };
  if (runOf(x) === runOf(y)) out.a = mergeAnswers(win.a, other.a);     // started again on one device: the old answers do not come back
  const done = earlier(x.done, y.done), best = Math.max(x.best ?? 0, y.best ?? 0);
  if (done) out.done = done;
  if (best) out.best = best;
  return out;
}
export function mergeLabs(a: Record<string, LabLike> = {}, b: Record<string, LabLike> = {}): Record<string, LabLike> {
  const out = { ...b };
  for (const [id, x] of Object.entries(a)) { const y = out[id]; out[id] = y ? mergeOne(x, y) : x; }
  return out;
}
