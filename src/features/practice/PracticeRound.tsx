// One round of one type: (a story first, when the type is one,) then its items, then the result.
import { useState } from "preact/hooks";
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
import type { RoundPlan } from "./round";

const GREAT = 0.8, CONTENT_POINTS = 5;

/** practising earns half a lesson's points */
const halved = (r: ItemRecord): ItemRecord =>
  (r.outcome.kind === "later" ? r : { ...r, outcome: { ...r.outcome, points: Math.ceil(r.outcome.points / 2) } });

/** what this play saves: its own mistakes, or the ones its type asked for */
export function practiceRecord(p: PracticePlay, r: ItemRecord): ItemRecord {
  const mine = p.mistakes && r.outcome.kind !== "solved" ? p.mistakes : r.mistakes;
  return halved({ ...r, mistakes: mine });
}

interface Props {
  kind: AnyKind;
  plan: RoundPlan;
  onSave: (p: PracticePlay, r: ItemRecord) => void;
  onPoints: (n: number) => void;
  onEnd: () => void;
  onAgain: () => void;
  onClose: () => void;
}

export function PracticeRound({ kind, plan, onSave, onPoints, onEnd, onAgain, onClose }: Props) {
  const [reading, setReading] = useState(plan.content !== undefined), [at, setAt] = useState(0), [over, setOver] = useState(false);
  const [score, setScore] = useState({ right: 0, points: 0 });
  const n = plan.plays.length;
  const finish = () => { setOver(true); onEnd(); };
  const earn = (points: number, right = 0) => setScore(s => ({ right: s.right + right, points: s.points + points }));
  const onItem = (p: PracticePlay, r: ItemRecord) => {
    const rec = practiceRecord(p, r);
    earn(rec.outcome.points, r.outcome.kind === "solved" || r.outcome.kind === "done" ? 1 : 0);
    onSave(p, rec);
  };
  const read = () => { onPoints(CONTENT_POINTS); earn(CONTENT_POINTS); setReading(false); if (!n) finish(); };
  const great = n > 0 && score.right / n >= GREAT;
  return (
    <FocusPage closeLabel="اخرج من التمرين" onClose={onClose} top={<ProgressBar value={over ? 1 : at / Math.max(1, n)} label={`تقدّمك في «${kind.name}»`} />}>
      {reading && plan.content && <StepPlayer type={plan.content.type} data={plan.content.data} onItem={() => undefined} onDone={read} />}
      {!reading && !over && <SequencePlayer plays={plan.plays} onItem={onItem} onMove={setAt} onDone={finish} />}
      {over && (
        <EndCard icon={great ? "trophy" : "dumbbell"} title={great ? "برافو عليك" : n ? "كويس إنك اتمرّنت" : "خلّصت القصة"} points={score.points}
          lines={[...(n ? [`جاوبت ${score.right} صح من ${n}.`] : []), ...(score.right < n ? ["الأسئلة اللي غلطت فيها أو سبتها مستنياك في المراجعة."] : [])]}>
          <Button variant="primary" block icon="rotate-ccw" onClick={onAgain}>جولة تانية</Button>
          <LinkButton href={HREF.home} block icon="house">الرئيسية</LinkButton>
        </EndCard>
      )}
    </FocusPage>
  );
}
