// A lab from the task to the end screen. It draws the saved progress and reports every answer; the page keeps it.
import { useEffect, useState } from "react";
import { RULES, type Assessor } from "@exercises/_lab/assess";
import type { Lab } from "@exercises/_lab/lab";
import { LabQuestion } from "@exercises/_lab/LabQuestion";
import type { Grade } from "@exercises/_lab/shared/grade";
import { keyOf } from "@exercises/_lab/shared/key";
import type { Saved } from "@exercises/_lab/useQuestion";
import type { LabEntry } from "@services/progress/state";
import { Button } from "@ui/Button/Button";
import { FocusPage } from "@ui/FocusPage/FocusPage";
import { LabEnd, type LabResult } from "./LabEnd";
import { LabStep } from "./LabStep";
import { LabHead, LabTask } from "./LabTask";
import { reachedOf, startOf, stepDone } from "./run";
import { StepBar } from "./StepBar";
import css from "./Lab.module.css";

interface Props {
  lab: Lab;
  /** what is saved of it now */
  entry: LabEntry;
  assessor?: Assessor;
  onAnswer: (key: string, skill: string, patch: Partial<Saved>) => void;
  onChecked: (grade: Grade) => void;
  onStep: (step: number) => void;
  onFinish: () => LabResult;
  onAgain: () => void;
  onClose: () => void;
}

export function LabPlayer({ lab, entry, assessor = RULES, onAnswer, onChecked, onStep, onFinish, onAgain, onClose }: Props) {
  const [at, setAt] = useState(() => startOf(lab, entry)), [end, setEnd] = useState<LabResult | null>(null);
  const step = lab.steps[at], last = at === lab.steps.length - 1;
  useEffect(() => { window.scrollTo(0, 0); }, [at, end]);
  const go = (to: number) => { setEnd(null); setAt(to); onStep(to); };
  const next = () => { if (last) setEnd(onFinish()); else go(at + 1); };
  if (!step) return null;
  return (
    <FocusPage closeLabel="اخرج من النشاط" onClose={onClose} top={<StepBar names={lab.steps.map(s => s.title)} step={end ? -1 : at} reached={reachedOf(lab, entry)} onGo={go} />}>
      {end ? <LabEnd lab={lab} result={end} onAgain={() => { onAgain(); go(0); }} onReview={() => go(0)} /> : (
        <div data-src={__FILE__} className={css.page} key={`${entry.run}:${at}`}>
          {at === 0 && <LabHead lab={lab} />}
          <LabTask lab={lab} open={at === 0} />
          <LabStep step={step} at={at} total={lab.steps.length}>
            {step.questions.map(q => {
              const key = keyOf(q);
              return <LabQuestion key={key} q={q} name={`${key}-${entry.run}`} saved={entry.a[key] as Saved | undefined} assessor={assessor} onSave={patch => onAnswer(key, step.skill, patch)} onChecked={onChecked} />;
            })}
          </LabStep>
          {stepDone(step, entry) ? <Button variant="primary" size="lg" block icon="chevron-left" onClick={next}>{last ? "شوف نتيجتك" : "الخطوة اللي بعدها"}</Button>
            : <p className={css.wait}>جاوب على أسئلة الخطوة عشان تكمّل. إجاباتك بتتحفظ لوحدها، وتقدر ترجع لها في أي وقت.</p>}
        </div>
      )}
    </FocusPage>
  );
}
