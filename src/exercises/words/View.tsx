// الكلمات, one word card: the English word + a speak button. «وريني المعنى» reveals the Arabic, then the learner
// reports «كنت عارفها» (right) or «مكنتش عارفها» (wrong). One answer per card, no retry.
import { useState } from "react";
import { Card } from "@ui/Card/Card";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { ChoiceGroup } from "@ui/Choice/ChoiceGroup";
import { Button } from "@ui/Button/Button";
import { SpeakButton } from "../_core/SpeakButton";
import type { ExerciseViewProps } from "../_core/view";
import type { WordsItem } from "./kind";
import { checkWords, type SelfReport } from "./check";
import { Mixed } from "@ui/Mixed/Mixed";
import css from "./View.module.css";

const REPORTS: { report: SelfReport; label: string }[] = [
  { report: "knew", label: "كنت عارفها" },
  { report: "didnt", label: "مكنتش عارفها" },
];

export default function WordsView({ item, onResult }: ExerciseViewProps<WordsItem>) {
  const [shown, setShown] = useState(false);
  const [report, setReport] = useState<SelfReport | null>(null);

  const answer = (r: SelfReport) => {
    setReport(r);
    onResult({ verdict: checkWords(r), tries: 1, final: true });
  };
  const stateOf = (r: SelfReport): ChoiceState =>
    report === null ? "idle" : report !== r ? "dim" : r === "knew" ? "right" : "wrong";
  const tone = report === null ? "plain" : report === "knew" ? "right" : "wrong";

  return (
    <Card tone={tone}>
      <div data-src={__FILE__} className={css.head}>
        <p className={css.word} lang="en" dir="ltr">{item.en}</p>
        <SpeakButton text={item.en} rate={0.85} label="اسمع الكلمة" />
      </div>
      {shown ? (
        <div className={css.back}>
          <p className={css.meaning}><Mixed text={item.ar} /></p>
          {item.ex && <SpeakButton text={item.ex} look="line" label="اسمع المثال" />}
        </div>
      ) : (
        <Button variant="ghost" block icon="eye" onClick={() => setShown(true)}>وريني المعنى</Button>
      )}
      {shown && (
        <ChoiceGroup center>
          {REPORTS.map(({ report: r, label }) => (
            <Choice key={r} text={label} state={stateOf(r)} onPick={() => answer(r)} />
          ))}
        </ChoiceGroup>
      )}
    </Card>
  );
}
