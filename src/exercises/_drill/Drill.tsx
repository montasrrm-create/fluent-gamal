// One grammar round: a question, its feedback, the next… then the result. Used by the grammar page (one unit or a mix),
// the lesson's grammar step and practice. Rules are in round.ts / formats.ts, saving in record.ts.
import { useMemo, useState } from "react";
import type { Progress } from "@services/progress/progress";
import { itemStrength, unitStars } from "@services/progress/gram";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { useCapabilities, type Capabilities } from "../_core/capabilities";
import { DrillEnd, type DrillResult } from "./DrillEnd";
import { Feedback } from "./Feedback";
import { buildQuestion, eligible, FORMATS, pickFormat, type Format, type Question } from "./formats";
import { parseItem, type DrillSentence } from "./item";
import { QuestionView } from "./Questions";
import { packRound, roundName, unpackRound } from "./place";
import { recordAnswer, recordRound } from "./record";
import { accuracy, answer, comboTimes, comboUp, startRound, type PoolItem, type Round } from "./round";
import css from "./Drill.module.css";

interface Props {
  pool: PoolItem[];
  questions: number;
  progress: Progress;
  /** the round is over and saved (the result is on screen) */
  onFinish?: ((r: DrillResult) => void) | undefined;
  onAgain?: (() => void) | undefined;
  onDone: () => void;
}
interface Asked { item: PoolItem; p: DrillSentence; q: Question; n: number }

function ask(r: Round, last: Format | null, caps: Capabilities, same: Format | null = null): Asked | null {
  const item = r.queue[0], raw = item?.unit.items[item.index];
  if (!item || !raw) return null;
  const p = parseItem(raw);
  return { item, p, q: buildQuestion(p, same && eligible(p, caps.canSpeak).includes(same) ? same : pickFormat(p, last, caps.canSpeak)), n: r.done };
}

function useDrill({ pool, questions, progress, onFinish }: Props) {
  const caps = useCapabilities();
  const name = useMemo(() => roundName(pool, questions), []);
  const left = useMemo(() => unpackRound(caps.rounds.read(name), pool), []);
  const [round, setRound] = useState(() => left?.round ?? startRound(pool, questions, q => itemStrength(progress.get(), q.unit.id, q.index)));
  const [asked, setAsked] = useState(() => ask(round, null, caps, left?.format));
  const [good, setGood] = useState<boolean | null>(null), [shown, setShown] = useState(false);
  const [result, setResult] = useState<DrillResult | null>(null);
  const units = useMemo(() => [...new Map(pool.map(x => [x.unit.id, x.unit])).values()], []);

  const onAnswer = (ok: boolean, gaveUp = false) => {
    if (good !== null || !asked) return;
    const next = answer(round, ok);
    recordAnswer(progress, asked.item, { good: ok, gaveUp, points: next.points }, Date.now());
    caps.sfx(!ok ? "wrong" : comboUp(next.round.combo) ? "combo" : "right");
    setRound(next.round);
    caps.rounds.save(name, next.round.queue.length ? packRound(next.round) : null);
    setGood(ok);
    setShown(gaveUp);
    void caps.speak(asked.p.full);
  };
  const end = () => {
    const bonus = recordRound(progress, round, units.map(u => u.id)), only = units.length === 1 ? units[0] : undefined;
    const r = { accuracy: accuracy(round), bestCombo: round.bestCombo, points: round.points + bonus, stars: only ? unitStars(progress.get(), only.id, only.items.length) : null };
    if (r.accuracy >= 70) caps.sfx("done");
    setResult(r);
    onFinish?.(r);
  };
  const onNext = () => {
    const next = ask(round, asked?.q.format ?? null, caps);
    if (!next) { end(); return; }
    caps.rounds.save(name, packRound(round, next.q.format));
    setAsked(next);
    setGood(null);
  };
  return { round, asked, good, shown, result, onAnswer, onNext };
}

function Combo({ combo }: { combo: number }) {
  if (!combo) return null;
  const times = comboTimes(combo);
  return <span className={`${css.combo} ${times > 1 ? css.hot : ""}`} aria-live="polite"><Icon name={times > 1 ? "zap" : "check"} /><bdi>{times > 1 ? `×${times}` : combo}</bdi></span>;
}

export function Drill(props: Props) {
  const { round, asked, good, shown, result, onAnswer, onNext } = useDrill(props);
  if (result) return <DrillEnd result={result} onAgain={props.onAgain} onDone={props.onDone} />;
  if (!asked) return null;
  const f = FORMATS[asked.q.format];
  return (
    <div data-src={__FILE__} className={css.drill}>
      <div className={css.head}><ProgressBar value={round.done / Math.max(1, round.total)} label="تقدّمك في الجولة" /><Combo combo={round.combo} /></div>
      <Card tone={good === null || shown ? "plain" : good ? "right" : "wrong"}>
        <div className={css.stack}>
          <p className={css.kind}><Icon name={f.icon} /><span>{f.name}</span><bdi className={css.count}>{asked.n + 1}/{round.total}</bdi></p>
          <QuestionView key={asked.n} p={asked.p} q={asked.q} answered={good !== null} onAnswer={onAnswer} />
        </div>
      </Card>
      {good !== null && <Feedback p={asked.p} good={good} shown={shown} track={asked.item.unit.track} rule={asked.item.unit.rule} last={!round.queue.length} onNext={onNext} />}
    </div>
  );
}
