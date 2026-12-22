// اختار الصح, one item: the question and its options. One answer: the right option is always shown, a wrong pick is
// marked, and the player shows «ليه؟» under it.
// Opinion question (answer null) → any pick is fine.
import { useState } from "preact/hooks";
import { ARABIC } from "@schema/text";
import { Card } from "@ui/Card/Card";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { Icon } from "@ui/Icon/Icon";
import type { ExerciseViewProps } from "../_core/view";
import { SpeakButton } from "../_core/SpeakButton";
import type { QuizItem } from "./kind";
import { checkQuiz } from "./check";
import css from "./View.module.css";

const langOf = (s: string): "ar" | "en" => (ARABIC.test(s) ? "ar" : "en");
const dirOf = (s: string): "rtl" | "ltr" => (ARABIC.test(s) ? "rtl" : "ltr");

function Question({ q }: { q: string }) {
  const english = langOf(q) === "en";
  return (
    <div data-src={__FILE__} class={css.question}>
      <p class={css.prompt} lang={langOf(q)} dir={dirOf(q)}>{q}</p>
      {english && <SpeakButton text={q} label="اسمع السؤال" />}
    </div>
  );
}

export default function QuizView({ item, onResult }: ExerciseViewProps<QuizItem>) {
  const [picked, setPicked] = useState<number | null>(null);
  const opinion = item.answer === null;

  const pick = (k: number) => {
    const verdict = checkQuiz(item, k);
    setPicked(k);
    onResult({ verdict, tries: 1, ...(verdict === "wrong" ? { final: true } : {}) });
  };
  const right = opinion ? picked : item.answer;
  const stateOf = (k: number): ChoiceState =>
    picked === null ? "idle" : k === right ? "right" : k === picked ? "wrong" : "dim";
  const tone = picked === null || opinion ? "plain" : picked === item.answer ? "right" : "wrong";

  return (
    <Card tone={tone}>
      <div data-src={__FILE__} class={css.body}>
        {opinion && (
          <p class={css.opinion}><Icon name="circle-help" /><span>إنت تختار إيه؟</span><small>مافيش إجابة غلط</small></p>
        )}
        <Question q={item.q} />
        <div class={css.choices}>
          {item.options.map((o, k) => (
            <Choice key={o} state={stateOf(k)} lang={langOf(o)} onPick={() => pick(k)}>{o}</Choice>
          ))}
        </div>
      </div>
    </Card>
  );
}
