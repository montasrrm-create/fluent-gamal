// قول ورايا, one item: hear the sentence (normal or slow), say it into the mic, see a score and the missed words.
// 70% or more = right. No mic on the device → the learner says it aloud and taps «قلتها» (verdict "done").
import { useState } from "preact/hooks";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { WordDiff } from "@ui/WordDiff/WordDiff";
import type { ExerciseViewProps } from "../_core/view";
import { SpeakButton } from "../_core/SpeakButton";
import { useListen } from "../_core/useListen";
import type { ShadowItem } from "./kind";
import { checkShadow, feedback, saidAloud, type ShadowCheck } from "./check";
import { Mixed } from "@ui/Mixed/Mixed";
import css from "./View.module.css";

type Phase =
  | { at: "idle" }
  | { at: "nothing" }
  | { at: "scored"; check: ShadowCheck; heard: string };

function Outcome({ phase }: { phase: Phase }) {
  if (phase.at === "nothing") return <p class={css.note}>مسمعتش حاجة، دوس على المايك تاني</p>;
  if (phase.at !== "scored") return null;
  const { score } = phase.check.result;
  const ok = phase.check.result.verdict === "right";
  return (
    <div class={css.result}>
      <WordDiff words={phase.check.words} />
      <p class={`${css.verdict} ${ok ? css.ok : css.bad}`}>
        <span class={css.score} lang="en" dir="ltr">{score}%</span>
        <span>{feedback(score)}</span>
      </p>
      <p class={css.heard}>سمعتك بتقول: <span lang="en" dir="ltr">{phase.heard}</span></p>
    </div>
  );
}

export default function ShadowView({ item, onResult }: ExerciseViewProps<ShadowItem>) {
  const [phase, setPhase] = useState<Phase>({ at: "idle" });
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState(false);

  const { canListen, listening, listen } = useListen(text => {
    if (text === null) { setPhase({ at: "nothing" }); return; }
    const check = checkShadow(item, text, tries + 1);
    setTries(tries + 1);
    setPhase({ at: "scored", check, heard: text });
    if (solved) return;   // already counted: more tries are practice only
    if (check.result.verdict === "right") setSolved(true);
    onResult(check.result);
  });
  const start = () => { setPhase({ at: "idle" }); void listen(); };
  const said = () => { setSolved(true); onResult(saidAloud()); };

  return (
    <Card tone={solved ? "right" : "plain"}>
      <div data-src={__FILE__} class={css.body}>
        <p class={css.sentence} lang="en" dir="ltr">{item.en}</p>
        {item.ar && <p class={css.meaning}><Mixed text={item.ar} /></p>}
        <div class={css.listenRow}>
          <SpeakButton text={item.en} look="button" />
          <SpeakButton text={item.en} look="button" slow />
        </div>
        {canListen ? (
          <Button variant="primary" size="lg" block icon="mic" busy={listening} onClick={start}>
            {listening ? "بسمعك…" : "قول الجملة"}
          </Button>
        ) : (
          <>
            <p class={css.note}>المايك مش متاح على الجهاز ده. اسمع الجملة وقولها بصوت عالي</p>
            <Button variant="primary" size="lg" block icon="check" disabled={solved} onClick={said}>قلتها</Button>
          </>
        )}
        <div aria-live="polite"><Outcome phase={phase} /></div>
      </div>
    </Card>
  );
}
