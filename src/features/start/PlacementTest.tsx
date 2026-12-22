// The level test on screen: one question, then right or wrong and why, then the next. Wrong ones go to review.
import { useState } from "react";
import type { McqMistake } from "@schema/mistake";
import type { PlacementItem } from "@schema/placement";
import { Mcq } from "@exercises/_ask/Mcq";
import { Verdict } from "@exercises/_ask/Verdict";
import { useCapabilities } from "@exercises/_core/capabilities";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { FocusPage } from "@ui/FocusPage/FocusPage";
import { Mixed } from "@ui/Mixed/Mixed";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { answerTest, MIN, startTest, type Test } from "./placement";
import css from "./Start.module.css";

const ALMOST = 0.96;

export const questionOf = (q: PlacementItem): McqMistake => ({
  t: "mcq", ar: q.prompt.ar, q: q.prompt.en, opts: q.options, a: q.options[q.answer] ?? "", why: q.explain, src: "اختبار المستوى",
  ...(q.text ? { text: q.text } : {}), ...(q.say ? { say: q.say } : {}), ...(q.skill === "listening" ? { listen: 1 as const } : {}),
});

interface Props { bank: PlacementItem[]; onWrong: (key: string, m: McqMistake) => void; onDone: (t: Test) => void; onClose: () => void }

export function PlacementTest({ bank, onWrong, onDone, onClose }: Props) {
  const { canSpeak, sfx, stop } = useCapabilities();
  const [test, setTest] = useState(() => startTest(bank, canSpeak)), [right, setRight] = useState<boolean | null>(null);
  if (!test.item) return null;
  const item = test.item, q = questionOf(item);
  const answer = (ok: boolean) => {
    setRight(ok);
    sfx(ok ? "right" : "wrong");
    if (!ok) onWrong(`P:${item.id}`, q);
  };
  const next = () => {
    const after = answerTest(test, right === true);
    stop();
    setRight(null);
    setTest(after);
    if (!after.item) onDone(after);
  };
  return (
    <FocusPage closeLabel="اخرج من الاختبار" onClose={onClose} top={<ProgressBar value={Math.min(ALMOST, test.log.length / MIN)} label="تقدّمك في الاختبار" />}>
      <Card>
        <div data-src={__FILE__} className={css.question}>
          <p className={css.head}><b><Mixed text={item.prompt.ar} /></b><span>سؤال <bdi>{test.log.length + 1}</bdi></span></p>
          <Mcq key={item.id} q={q} answered={right !== null} onAnswer={answer} />
        </div>
      </Card>
      {right !== null && <Verdict good={right} title={right ? "صح" : "مش دي"} say={item.say} why={item.explain} />}
      {right !== null && <Button variant="primary" size="lg" block icon="chevron-left" onClick={next}>كمّل</Button>}
    </FocusPage>
  );
}
