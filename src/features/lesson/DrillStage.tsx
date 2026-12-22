// The grammar round inside a lesson: the rule (closed) and 8 questions about it.
import { useState } from "react";
import type { GrammarUnit } from "@schema/grammar";
import { Drill } from "@exercises/_drill/Drill";
import { poolOf } from "@exercises/_drill/round";
import type { Progress } from "@services/progress/progress";
import { Button } from "@ui/Button/Button";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { Rich } from "@ui/Rich/Rich";
import css from "./DrillStage.module.css";

const QUESTIONS = 8;

interface Props { unit: GrammarUnit; progress: Progress; onPoints: (points: number) => void; onDone: () => void }

export function DrillStage({ unit, progress, onPoints, onDone }: Props) {
  const [round, setRound] = useState(0), [over, setOver] = useState(false);
  const again = () => { setRound(round + 1); setOver(false); };
  return (
    <section data-src={__FILE__} className={css.stage}>
      <h2 className={css.title}><Mixed text={unit.title} /></h2>
      <details className={css.rule}>
        <summary><Icon name="book-open" /> شرح القاعدة</summary>
        <Rich html={unit.rule} />
      </details>
      <Drill key={round} pool={poolOf([unit])} questions={QUESTIONS} progress={progress} onAgain={again} onDone={onDone}
        onFinish={r => { setOver(true); onPoints(r.points); }} />
      {!over && <Button variant="ghost" block icon="chevron-left" onClick={onDone}>تخطّى القاعدة دلوقتي</Button>}
    </section>
  );
}
