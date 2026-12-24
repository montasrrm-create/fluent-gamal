// الكلمات: flashcards. See (and hear) one side, remember the other, flip (with the word's «ليه؟»), say if you knew it.
// A forgotten word comes back at the end of the round.
import { countedNoun } from "@ui/text/count";
import { useEffect, useMemo, useState } from "react";
import { wordWhys } from "@exercises/_ask/wordWhys";
import { useCapabilities } from "@exercises/_core/capabilities";
import { shuffle } from "@exercises/_core/random";
import { SpeakButton } from "@exercises/_core/SpeakButton";
import type { Content } from "@services/content/content";
import type { Progress } from "@services/progress/progress";
import { addXP } from "@services/progress/rules";
import { answerWord, type SrsWord } from "@services/progress/srs";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { EndCard } from "@ui/EndCard/EndCard";
import { Counter, FocusPage } from "@ui/FocusPage/FocusPage";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { Mixed } from "@ui/Mixed/Mixed";
import { Why } from "@ui/Why/Why";
import { useLoaded } from "@ui/hooks/useStore";
import css from "./WordsRound.module.css";

const POINTS = 2;
type Side = "en" | "ar";

function Flash({ w, side, flipped }: { w: SrsWord; side: Side; flipped: boolean }) {
  const english = <div className={css.english}><b lang="en" dir="ltr">{w.word}</b><SpeakButton text={w.word} rate={0.85} label="اسمع الكلمة" /></div>;
  return (
    <Card>
      <div data-src={__FILE__} className={css.card}>
        {side === "en" ? english : <p className={css.arabic}><Mixed text={w.ar} /></p>}
        {!flipped && side === "ar" && <p className={css.hint}>قولها بالإنجليزي في دماغك أو بصوت عالي</p>}
        {flipped && <hr className={css.line} />}
        {flipped && (side === "en" ? <p className={css.arabic}><Mixed text={w.ar} /></p> : english)}
        {flipped && w.ex && <SpeakButton text={w.ex} look="line" label="اسمع المثال" />}
      </div>
    </Card>
  );
}

interface Props { words: SrsWord[]; progress: Progress; content: Content; onEnd: () => void; onClose: () => void }

export function WordsRound({ words, progress, content, onEnd, onClose }: Props) {
  const { speak } = useCapabilities();
  const [queue, setQueue] = useState(() => shuffle(words)), [side, setSide] = useState<Side>("en");
  const [flipped, setFlipped] = useState(false), [known, setKnown] = useState(0);
  const w = queue[0];
  const whyOfWord = useMemo(() => wordWhys(content, Object.keys(progress.get().done)), []);
  const why = useLoaded(() => (w ? whyOfWord(w.word) : Promise.resolve(undefined)), w?.word);
  useEffect(() => { if (w && (side === "en") !== flipped) void speak(w.word, { rate: 0.85 }); }, [w, side, flipped]);
  const answer = (knew: boolean) => {
    if (!w) return;
    progress.update(s => { const saved = answerWord(s, w.word, knew, Date.now()); return knew ? addXP(saved, POINTS, progress.today()) : saved; });
    setFlipped(false);
    if (knew) setKnown(known + 1);
    setQueue(knew ? queue.slice(1) : [...queue.slice(1), { ...w }]);
    if (knew && queue.length === 1) onEnd();
  };
  return (
    <FocusPage closeLabel="اخرج من المراجعة" onClose={onClose}
      top={<><ProgressBar value={known / words.length} label="تقدّمك في الكلمات" />{w && <Counter now={known + 1} total={words.length} />}</>}>
      {!w ? (
        <EndCard icon="circle-check" title="خلّصت الكلمات" points={known * POINTS} lines={[`راجعت ${countedNoun(known, "كلمة", "كلمات")}. هتظهر لك تاني في الوقت المناسب.`]}>
          <Button variant="primary" block icon="chevron-right" onClick={onClose}>رجوع للمراجعة</Button>
        </EndCard>
      ) : (
        <>
          <Flash w={w} side={side} flipped={flipped} />
          {flipped && <Why html={why ?? undefined} />}
          {flipped ? (
            <div className={css.row}>
              <Button block icon="rotate-ccw" onClick={() => answer(false)}>نسيتها</Button>
              <Button block variant="primary" icon="check" onClick={() => answer(true)}>عرفتها</Button>
            </div>
          ) : <Button block variant="primary" size="lg" icon="rotate-ccw" onClick={() => setFlipped(true)}>اقلب الكارت</Button>}
          <Button variant="ghost" icon="arrow-left-right" onClick={() => { setFlipped(false); setSide(side === "en" ? "ar" : "en"); }}>
            {side === "en" ? "اعكس: من العربي للإنجليزي" : "اعكس: من الإنجليزي للعربي"}
          </Button>
        </>
      )}
    </FocusPage>
  );
}
