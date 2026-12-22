// غلطاتك / سبتها لبعدين: every saved question again, until each one is right twice.
import { useMemo, useState } from "preact/hooks";
import { AskMistake, type Reply } from "@exercises/_ask/AskMistake";
import { Verdict } from "@exercises/_ask/Verdict";
import { whyOf } from "@exercises/_ask/whyOf";
import { useCapabilities } from "@exercises/_core/capabilities";
import { shuffle } from "@exercises/_core/random";
import type { Content } from "@services/content/content";
import type { OpenMistake } from "@services/progress/mistakes";
import type { Progress } from "@services/progress/progress";
import { addXP, answerMistake, MIST_OK } from "@services/progress/rules";
import { Button } from "@ui/Button/Button";
import { EndCard } from "@ui/EndCard/EndCard";
import { Counter, FocusPage } from "@ui/FocusPage/FocusPage";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { useLoaded } from "@ui/hooks/useStore";
import { answered, current, move, startQueue } from "./queue";

const POINTS = 3;

interface Props {
  items: OpenMistake[];
  /** the list's name on screen */
  list: string;
  progress: Progress;
  content: Content;
  /** how many are still open in this list */
  left: () => number;
  onEnd: () => void;
  onClose: () => void;
}

function textsOf(m: OpenMistake, r: Reply, comesBack: boolean, list: string) {
  if (r === "right") return { title: m.ok + 1 >= MIST_OK ? "صح، كده اتقفلت" : "صح، مرة كمان وتتقفل" };
  return { title: r === "unknown" ? "دي الإجابة الصح" : "مش دي. الصح متعلّم عليه", note: `مش هننساها: ${comesBack ? "هتيجيلك تاني في آخر المراجعة دي، و" : ""}هتفضل في «${list}» لحد ما تجاوبها صح مرتين.` };
}

/** the answer's feedback; the explanation may come from the lesson the mistake was made in */
function Feedback({ m, reply, comesBack, list, content }: { m: OpenMistake; reply: Reply; comesBack: boolean; list: string; content: Content }) {
  const why = useLoaded(() => whyOf(content, m.key, m.mistake), m.key);
  const say = m.mistake.t === "mcq" ? m.mistake.say : m.mistake.en;
  return <Verdict good={reply === "right"} {...textsOf(m, reply, comesBack, list)} say={say} why={why ?? undefined} />;
}

function useRound({ items, progress }: Props) {
  const { speak, sfx } = useCapabilities();
  const [queue, setQueue] = useState(() => startQueue(shuffle(items)));
  const [reply, setReply] = useState<{ r: Reply; comesBack: boolean } | null>(null);
  const m = current(queue);
  const next = () => { setReply(null); setQueue(move); };
  const onReply = (r: Reply) => {
    if (!m) return;
    if (r === "later") { next(); return; }              // still saved, not counted as wrong
    const good = r === "right", after = answered(queue, good);
    progress.update(s => {
      const saved = answerMistake(s, m.key, good, Date.now());
      return good ? addXP(saved, POINTS, progress.today()) : saved;
    });
    sfx(good ? "right" : "wrong");
    const say = m.mistake.t === "mcq" ? m.mistake.say : m.mistake.t === "order" ? m.mistake.en : undefined;
    if (say) void speak(say);
    setReply({ r, comesBack: after.items.length > queue.items.length });
    setQueue(after);
  };
  return { queue, m, reply, onReply, next };
}

export function MistakesRound(p: Props) {
  const { queue, m, reply, onReply, next } = useRound(p);
  const live = useMemo(() => (m ? p.progress.get().mist[m.key]?.ok ?? 0 : 0), [queue.index]);   // it may be the second time in this round
  const total = queue.items.length, left = p.left();
  return (
    <FocusPage closeLabel="اخرج من المراجعة" onClose={p.onClose}
      top={<><ProgressBar value={queue.index / total} label="تقدّمك في المراجعة" />{m && <Counter now={queue.index + 1} total={total} />}</>}>
      {m ? (
        <>
          <AskMistake key={queue.index} mistake={m.mistake} onReply={onReply} />
          {reply && <Feedback m={{ ...m, ok: live }} reply={reply.r} comesBack={reply.comesBack} list={p.list} content={p.content} />}
          {reply && <Button variant="primary" block icon="chevron-left" onClick={() => { next(); if (queue.index + 1 >= total) p.onEnd(); }}>كمّل</Button>}
        </>
      ) : (
        <EndCard icon={queue.right ? "trophy" : "dumbbell"} title={queue.right ? "برافو عليك" : "كويس إنك جرّبت"} points={queue.right * POINTS}
          lines={[`جاوبت ${queue.right} صح.`, left ? `فاضل ${left} في «${p.list}»، هيرجعولك المرة الجاية لحد ما تجاوبهم صح.` : "كده خلّصت كل اللي هنا."]}>
          <Button variant="primary" block icon="chevron-right" onClick={p.onClose}>رجوع للمراجعة</Button>
        </EndCard>
      )}
    </FocusPage>
  );
}
