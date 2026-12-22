// كمّل الجملة, one item: the sentence with a blank and the answer chips. Wrong pick → mark it, learner tries again.
import { useState } from "react";
import { Card } from "@ui/Card/Card";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { ChoiceGroup } from "@ui/Choice/ChoiceGroup";
import type { ExerciseViewProps } from "../_core/view";
import type { GapItem } from "./kind";
import { checkGap } from "./check";
import css from "./View.module.css";

export default function GapsView({ item, onResult, revealed = false }: ExerciseViewProps<GapItem>) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [solved, setSolved] = useState(false), open = solved || revealed;

  const pick = (c: string) => {
    const verdict = checkGap(item, c);
    const tries = wrong.length + 1;
    if (verdict === "right") setSolved(true); else setWrong([...wrong, c]);
    onResult({ verdict, tries });
  };
  const stateOf = (c: string): ChoiceState =>
    open ? (c === item.answer ? "right" : "dim") : wrong.includes(c) ? "wrong" : "idle";

  return (
    <Card tone={solved ? "right" : "plain"}>
      <p data-src={__FILE__} className={css.sentence} lang="en" dir="ltr">
        {item.before}<span className={css.gap}>{open ? item.answer : " "}</span>{item.after}
      </p>
      <ChoiceGroup>
        {item.choices.map(c => <Choice key={c} state={stateOf(c)} text={c} onPick={() => pick(c)} />)}
      </ChoiceGroup>
    </Card>
  );
}
