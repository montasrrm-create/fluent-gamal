// A whole lesson: top bar (close + progress), the current step through the shared StepPlayer, then the end screen.
// Knows nothing about saving: it reports each item through onItem and the end through onFinish; the page decides.
import { useEffect, useState } from "preact/hooks";
import type { Lesson } from "@schema/lesson";
import type { ItemResult } from "@schema/result";
import { StepPlayer } from "@exercises/_player/StepPlayer";
import { Button } from "@ui/Button/Button";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { itemId, nextStep, recordItem, startRun, summarize, fraction, type Summary } from "./run";
import { LessonEnd } from "./LessonEnd";
import css from "./LessonRunner.module.css";

export interface LessonRunnerProps {
  lesson: Lesson;
  /** id like "hp-01:3:2" (lesson:step:item) and the item's answers, once it settles */
  onItem: (id: string, results: ItemResult[]) => void;
  onFinish: (summary: Summary) => void;
  onClose: () => void;
}

export function LessonRunner({ lesson, onItem, onFinish, onClose }: LessonRunnerProps) {
  const [run, setRun] = useState(() => startRun(lesson.steps.length));
  const step = lesson.steps[run.step];
  const item = (key: string, results: ItemResult[]) => {
    setRun(s => recordItem(s, key, results));
    onItem(itemId(lesson.id, run.step, key), results);
  };
  // always from the latest state: the last item of a step is recorded in the same tick as the step ends
  const done = () => setRun(nextStep);
  useEffect(() => { if (run.finished) onFinish(summarize(run)); }, [run.finished]);   // once, when it finishes
  return (
    <main data-src={__FILE__} class={css.page}>
      <header class={css.top}>
        <Button variant="ghost" icon="x" label="اقفل الدرس" onClick={onClose} />
        <ProgressBar value={fraction(run)} label="تقدّمك في الدرس" />
      </header>
      {run.finished || !step
        ? <LessonEnd title={lesson.title} summary={summarize(run)} onClose={onClose} />
        : <StepPlayer key={run.step} type={step.type} data={step.data} onItem={item} onDone={done} />}
    </main>
  );
}
