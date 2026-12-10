// اختار الصح, one item: the question and its options. Wrong pick → marked, the learner tries again.
// Right pick → the others are dimmed and the explanation shows. Opinion question (answer null) → any pick is fine.
import { useState } from "preact/hooks";
import { ARABIC } from "@schema/text";
import { Card } from "@ui/Card/Card";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { Icon } from "@ui/Icon/Icon";
import type { ExerciseViewProps } from "../_core/view";
import { useCapabilities } from "../_core/capabilities";
import type { QuizItem } from "./kind";
import { checkQuiz } from "./check";
import { Rich } from "./Rich";
import css from "./View.module.css";

const langOf = (s: string): "ar" | "en" => (ARABIC.test(s) ? "ar" : "en");
const dirOf = (s: string): "rtl" | "ltr" => (ARABIC.test(s) ? "rtl" : "ltr");

function Question({ q }: { q: string }) {
  const { speak } = useCapabilities();
  const english = langOf(q) === "en";
  return (
    <div data-src={__FILE__} class={css.question}>
      <p class={css.prompt} lang={langOf(q)} dir={dirOf(q)}>{q}</p>
      {english && (
        <button type="button" class={css.speak} aria-label="اسمع السؤال" title="اسمع السؤال" onClick={() => void speak(q)}>
          <Icon name="volume-2" />
        </button>
      )}
    </div>
  );
}

export default function QuizView({ item, onResult }: ExerciseViewProps<QuizItem>) {
  const [wrong, setWrong] = useState<number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const opinion = item.answer === null;

  const pick = (k: number) => {
    const verdict = checkQuiz(item, k);
    if (verdict === "wrong") setWrong([...wrong, k]); else setPicked(k);
    onResult({ verdict, tries: wrong.length + 1 });
  };
  const stateOf = (k: number): ChoiceState =>
    picked !== null ? (k === picked ? "right" : "dim") : wrong.includes(k) ? "wrong" : "idle";

  return (
    <Card tone={picked !== null && !opinion ? "right" : "plain"}>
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
        {wrong.length > 0 && picked === null && <p class={css.retry} role="status">مش دي، جرّب تاني</p>}
        {picked !== null && item.why && (
          <div class={css.why} role="status"><Icon name="lightbulb" /><Rich html={item.why} /></div>
        )}
      </div>
    </Card>
  );
}
