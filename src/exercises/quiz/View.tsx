// اختار الصح, one item: the question and its options. One answer: the right option is always shown, a wrong pick is
// marked, and the player shows «ليه؟» under it.
// Opinion question (answer null) → any pick is fine.
import { useState } from "react";
import { Card } from "@ui/Card/Card";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { Icon } from "@ui/Icon/Icon";
import { TextBlock } from "@ui/Mixed/Mixed";
import { directionOf } from "@ui/text/direction";
import type { ExerciseViewProps } from "../_core/view";
import { SpeakButton } from "../_core/SpeakButton";
import type { QuizItem } from "./kind";
import { checkQuiz } from "./check";
import css from "./View.module.css";

function Question({ q }: { q: string }) {
  return (
    <div data-src={__FILE__} className={css.question}>
      <TextBlock className={css.prompt} text={q} />
      {directionOf(q) === "ltr" && <SpeakButton text={q} label="اسمع السؤال" />}
    </div>
  );
}

export default function QuizView({ item, onResult, revealed = false }: ExerciseViewProps<QuizItem>) {
  const [picked, setPicked] = useState<number | null>(null);
  const opinion = item.answer === null;

  const pick = (k: number) => {
    const verdict = checkQuiz(item, k);
    setPicked(k);
    onResult({ verdict, tries: 1, ...(verdict === "wrong" ? { final: true } : {}) });
  };
  const right = opinion ? picked : item.answer;
  const stateOf = (k: number): ChoiceState =>
    picked === null && !revealed ? "idle" : k === right ? "right" : k === picked ? "wrong" : "dim";
  const tone = picked === null || opinion ? "plain" : picked === item.answer ? "right" : "wrong";

  return (
    <Card tone={tone}>
      <div data-src={__FILE__} className={css.body}>
        {opinion && (
          <p className={css.opinion}><Icon name="circle-help" /><span>إنت تختار إيه؟</span><small>مافيش إجابة غلط</small></p>
        )}
        <Question q={item.q} />
        <div className={css.choices}>
          {item.options.map((o, k) => (
            <Choice key={o} state={stateOf(k)} text={o} onPick={() => pick(k)} />
          ))}
        </div>
      </div>
    </Card>
  );
}
