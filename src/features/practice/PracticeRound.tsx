// One round of one type: (a story first, when the type is one,) then its items, then the result. It may start in the
// middle: the plan says where and with what score.
import { useState } from "react";
import type { AnyKind } from "@exercises/_core/kind";
import type { ItemRecord } from "@exercises/_player/saved";
import type { PracticePlay } from "@exercises/_player/practice";
import { SequencePlayer } from "@exercises/_player/SequencePlayer";
import { StepPlayer } from "@exercises/_player/StepPlayer";
import { HREF } from "@services/path/links";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { EndCard } from "@ui/EndCard/EndCard";
import { FocusPage } from "@ui/FocusPage/FocusPage";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import type { Dealt, RoundPlan } from "./round";
import css from "./PracticeRound.module.css";

const GREAT = 0.8, CONTENT_POINTS = 5;

/** practising earns half a lesson's points */
const halved = (r: ItemRecord): ItemRecord =>
  (r.outcome.kind === "later" ? r : { ...r, outcome: { ...r.outcome, points: Math.ceil(r.outcome.points / 2) } });

/** what this play saves: its own mistakes, or the ones its type asked for */
export function practiceRecord(p: PracticePlay, r: ItemRecord): ItemRecord {
  const mine = p.mistakes && r.outcome.kind !== "solved" ? p.mistakes : r.mistakes;
  return halved({ ...r, mistakes: mine });
}

function RoundEnd({ right, of, points, onAgain }: { right: number; of: number; points: number; onAgain: () => void }) {
  const great = of > 0 && right / of >= GREAT;
  const lines = [...(of ? [`جاوبت ${right} صح من ${of}.`] : []), ...(right < of ? ["الأسئلة اللي غلطت فيها أو سبتها مستنياك في المراجعة."] : [])];
  return (
    <EndCard icon={great ? "trophy" : "dumbbell"} title={great ? "برافو عليك" : of ? "كويس إنك اتمرّنت" : "خلّصت القصة"} points={points} lines={lines}>
      <Button variant="primary" block icon="rotate-ccw" onClick={onAgain}>جولة تانية</Button>
      <LinkButton href={HREF.home} block icon="house">الرئيسية</LinkButton>
    </EndCard>
  );
}

interface Props {
  kind: AnyKind;
  plan: RoundPlan;
  /** «شفت 24 من 96»: skipped ones count too, they wait in review */
  status: string;
  onSave: (p: Dealt, r: ItemRecord, right: number) => void;
  onRead: (id: string, points: number) => void;
  onEnd: () => void;
  onAgain: () => void;
  onClose: () => void;
}

export function PracticeRound({ kind, plan, status, onSave, onRead, onEnd, onAgain, onClose }: Props) {
  const [reading, setReading] = useState(plan.content !== undefined && !plan.content.read);
  const [at, setAt] = useState(plan.startAt), [over, setOver] = useState(false);
  const [score, setScore] = useState({ right: plan.right, points: plan.points });
  const n = plan.plays.length;
  const finish = () => { setOver(true); onEnd(); };
  const earn = (points: number, right = 0) => setScore(s => ({ right: s.right + right, points: s.points + points }));
  const onItem = (p: Dealt, r: ItemRecord) => {
    const rec = practiceRecord(p, r), right = r.outcome.kind === "solved" || r.outcome.kind === "done" ? 1 : 0;
    earn(rec.outcome.points, right);
    onSave(p, rec, right);
  };
  const read = () => { onRead(plan.content?.id ?? "", CONTENT_POINTS); earn(CONTENT_POINTS); setReading(false); if (!n) finish(); };
  return (
    <FocusPage closeLabel="اخرج من التمرين" onClose={onClose} top={<ProgressBar value={over ? 1 : at / Math.max(1, n)} label={`تقدّمك في «${kind.name}»`} />}>
      {!over && <p data-src={__FILE__} className={css.status}>{plan.restarted ? "خلّصت كل تمارين النوع ده، بنبدأ من الأول" : status}</p>}
      {reading && plan.content && <StepPlayer type={plan.content.type} data={plan.content.data} onItem={() => undefined} onDone={read} />}
      {!reading && !over && <SequencePlayer plays={plan.plays} startAt={plan.startAt} onItem={onItem} onMove={setAt} onDone={finish} />}
      {over && <RoundEnd {...score} of={n} onAgain={onAgain} />}
    </FocusPage>
  );
}
