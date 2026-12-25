// Pick one (a tap answers, a wrong one says why and the rest stay open) or tick all that apply, then check.
import { useMemo } from "react";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { isMulti } from "./shared/grade";
import { mixed } from "./shared/key";
import type { ChoiceQ } from "./shared/types";
import type { QuestionState } from "./useQuestion";
import css from "./Lab.module.css";

export function ChoiceAnswer({ q, state, name }: { q: ChoiceQ; state: QuestionState; name: string }) {
  const order = useMemo(() => mixed(q.options.length, name), [name]), multi = isMulti(q);
  const picks = Array.isArray(state.value) ? state.value.filter(x => typeof x === "number") : [];
  const judged = state.checked && state.checked.value === state.value ? state.checked.grade.parts : [];
  const pick = (k: number) => {
    if (!multi) { void state.check([...picks, k]); return; }
    state.change(picks.includes(k) ? picks.filter(x => x !== k) : [...picks, k]);
  };
  const stateOf = (k: number): ChoiceState => {
    if (state.settled) return q.options[k]?.right ? "right" : !multi && picks.includes(k) ? "wrong" : "dim";
    if (!multi) return picks.includes(k) ? "wrong" : "idle";
    const part = judged.find(p => p.at === k);
    return !picks.includes(k) ? "idle" : part && !part.ok ? "picked-wrong" : "picked";
  };
  return (
    <div data-src={__FILE__} className={css.stack} role="group" aria-label={multi ? "اختار كل الصح" : "اختار واحدة"}>
      {order.map(k => <Choice key={k} state={stateOf(k)} text={q.options[k]?.text ?? ""} onPick={() => pick(k)} />)}
    </div>
  );
}
