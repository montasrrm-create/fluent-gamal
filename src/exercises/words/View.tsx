// الكلمات, one word card: the English word + a speak button. «وريني المعنى» reveals the Arabic, then the learner
// reports «كنت عارفها» (right) or «مكنتش عارفها» (wrong). One answer per card, no retry.
import { useState } from "preact/hooks";
import { Card } from "@ui/Card/Card";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { Icon } from "@ui/Icon/Icon";
import { useCapabilities } from "../_core/capabilities";
import type { ExerciseViewProps } from "../_core/view";
import type { WordsItem } from "./kind";
import { checkWords, type SelfReport } from "./check";
import css from "./View.module.css";

const REPORTS: { report: SelfReport; label: string }[] = [
  { report: "knew", label: "كنت عارفها" },
  { report: "didnt", label: "مكنتش عارفها" },
];

export default function WordsView({ item, onResult }: ExerciseViewProps<WordsItem>) {
  const { speak } = useCapabilities();
  const [shown, setShown] = useState(false);
  const [report, setReport] = useState<SelfReport | null>(null);

  const answer = (r: SelfReport) => {
    setReport(r);
    onResult({ verdict: checkWords(r), tries: 1 });
  };
  const stateOf = (r: SelfReport): ChoiceState =>
    report === null ? "idle" : report !== r ? "dim" : r === "knew" ? "right" : "wrong";
  const tone = report === null ? "plain" : report === "knew" ? "right" : "wrong";

  return (
    <Card tone={tone}>
      <div data-src={__FILE__} class={css.head}>
        <p class={css.word} lang="en" dir="ltr">{item.en}</p>
        <button type="button" class={css.say} onClick={() => void speak(item.en, { rate: 0.85 })}>
          <Icon name="volume-2" label="اسمع الكلمة" />
        </button>
      </div>
      {shown ? <p class={css.meaning}>{item.ar}</p> : (
        <button type="button" class={css.reveal} onClick={() => setShown(true)}>
          <Icon name="eye" /><span>وريني المعنى</span>
        </button>
      )}
      {shown && (
        <div class={css.reports}>
          {REPORTS.map(({ report: r, label }) => (
            <Choice key={r} lang="ar" state={stateOf(r)} onPick={() => answer(r)}>{label}</Choice>
          ))}
        </div>
      )}
    </Card>
  );
}
