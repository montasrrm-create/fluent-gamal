// One question of a lab as state: what is typed, the last check, how many tries. Every change is reported at once,
// so nothing is lost when the learner leaves in the middle.
import { useState } from "react";
import { assess, type Assessor } from "./assess";
import { grade, isFilled, rightAnswer, type Grade } from "./shared/grade";
import type { Answer, Question } from "./shared/types";

/** what is kept of one answer: v = the answer, n = checks so far, s = best score 0..100, c = v is checked, end = settled, r = the answer was shown */
export interface Saved { v: Answer; n: number; s: number; c?: number; end?: number; r?: number }

/** right at once = 100, then less with every try; writing is meant to be improved, so it only counts what is in it */
export const scoreOf = (q: Question, g: Grade, tries: number): number =>
  q.type === "write" ? Math.round(g.share * 100) : g.ok ? Math.max(30, 100 - 30 * (tries - 1)) : 0;

const EMPTY: Saved = { v: "", n: 0, s: 0 };
interface Checked { value: Answer; grade: Grade; byRules: boolean }

export function useQuestion(q: Question, saved: Saved | undefined, assessor: Assessor, onSave: (patch: Partial<Saved>) => void) {
  const [kept, setKept] = useState<Saved>(saved ?? { ...EMPTY, v: q.type === "write" ? "" : [] });
  const [checked, setChecked] = useState<Checked | null>(() => (saved?.c ? { value: saved.v, grade: grade(q, saved.v), byRules: true } : null));
  const [busy, setBusy] = useState(false);
  const save = (patch: Partial<Saved>) => { setKept(k => ({ ...k, ...patch })); onSave(patch); };

  const check = async (v: Answer): Promise<Grade> => {
    setBusy(true);
    const r = await assess(assessor, q, v), g = r.grade;
    setBusy(false);
    setChecked({ value: v, grade: g, byRules: r.kind === "rules" });
    if (g.short) { save({ v }); return g; }                          // nothing was judged yet: not a try
    const n = kept.n + 1, s = kept.r ? kept.s : Math.max(kept.s, scoreOf(q, g, n));
    save({ v, n, s, c: 1, ...(g.ok || q.type === "write" ? { end: 1 } : {}) });
    return g;
  };
  return {
    value: kept.v, checked, busy, tries: kept.n, settled: Boolean(kept.end), revealed: Boolean(kept.r), filled: isFilled(q, kept.v),
    change: (v: Answer) => { if (v !== kept.v) save({ v, c: 0 }); },
    check,
    reveal: () => { save({ r: 1, end: 1, ...(q.type === "write" ? {} : { v: rightAnswer(q), c: 1 }) }); if (q.type !== "write") setChecked({ value: rightAnswer(q), grade: grade(q, rightAnswer(q)), byRules: true }); },
  };
}
export type QuestionState = ReturnType<typeof useQuestion>;
