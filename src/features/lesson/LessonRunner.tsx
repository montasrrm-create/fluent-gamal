// A whole lesson: top bar (close + a segment per screen), the current screen, then the end screen.
// Knows nothing about saving lessons: it reports every item, every new screen and the end; the page decides.
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import type { Track } from "@schema/catalog";
import type { GrammarUnit } from "@schema/grammar";
import type { Lesson } from "@schema/lesson";
import { useCapabilities } from "@exercises/_core/capabilities";
import type { ItemRecord } from "@exercises/_player/saved";
import { StepPlayer } from "@exercises/_player/StepPlayer";
import type { Progress } from "@services/progress/progress";
import { FocusPage } from "@ui/FocusPage/FocusPage";
import { DrillStage } from "./DrillStage";
import { LessonEnd, type EndInfo } from "./LessonEnd";
import { LessonHead } from "./LessonHead";
import { addPoints, goTo, isNew, nextStep, recordItem, startRun, summarize, type Summary } from "./run";
import { Segments } from "./Segments";
import { stagesOf, type Stage } from "./stages";

export interface LessonRunnerProps {
  lesson: Lesson;
  track?: Track | undefined;
  /** the grammar unit practised in the middle, already loaded */
  unit?: GrammarUnit | null | undefined;
  progress: Progress;
  /** the screen to open first (resume) */
  startAt?: number;
  /** an item answered for the first time in this run */
  onItem: (record: ItemRecord) => void;
  onStep: (step: number) => void;
  /** the lesson is over: save it and say what comes next */
  onFinish: (summary: Summary) => EndInfo;
  onClose: () => void;
  /** extra content of the end screen (save your progress, a daily reminder) */
  endExtra?: ReactNode;
}

/** the name a step keeps its place under */
const placeOf = (lesson: Lesson, step: number): string => `${lesson.id}_${step}`;

function useRun(p: LessonRunnerProps, total: number) {
  const [run, setRun] = useState(() => startRun(total, p.startAt));
  const [end, setEnd] = useState<EndInfo | null>(null), { rounds } = useCapabilities();
  // finished: a replay starts every step from its first question, also the steps that were jumped over
  const forget = () => { for (let i = 0; i < total; i++) rounds.save(placeOf(p.lesson, i), null); };
  const item = (key: string, record: ItemRecord) => {
    if (isNew(run, key)) p.onItem(record);
    setRun(s => recordItem(s, key, record.outcome));
  };
  useEffect(() => { if (run.finished) { forget(); setEnd(p.onFinish(summarize(run))); } else p.onStep(run.step); }, [run.finished, run.step]);
  useEffect(() => { scrollTo({ top: 0 }); }, [run.step, run.finished]);
  return { run, setRun, end, item };
}

export function LessonRunner(p: LessonRunnerProps) {
  const stages = useMemo(() => stagesOf(p.lesson, p.unit ?? null), []);
  const { run, setRun, end, item } = useRun(p, stages.length);
  const done = () => setRun(nextStep);   // always from the latest state: the last item is recorded in the same tick
  const screen = (stage: Stage) => (stage.kind === "drill"
    ? <DrillStage key={run.step} unit={stage.unit} progress={p.progress} onPoints={n => setRun(s => addPoints(s, n))} onDone={done} />
    : <StepPlayer key={run.step} type={stage.type} data={stage.data} place={placeOf(p.lesson, run.step)} onItem={item} onDone={done} />);
  const stage = stages[run.step];
  return (
    <FocusPage closeLabel="اقفل الدرس" onClose={p.onClose}
      top={<Segments names={stages.map(s => s.name)} step={run.step} reached={run.reached} finished={run.finished} onGo={i => setRun(s => goTo(s, i))} />}>
      {run.step === 0 && !run.finished && <LessonHead lesson={p.lesson} track={p.track} />}
      {!run.finished && stage && screen(stage)}
      {end && <LessonEnd title={p.lesson.title} summary={summarize(run)} info={end} onClose={p.onClose}>{p.endExtra}</LessonEnd>}
    </FocusPage>
  );
}
