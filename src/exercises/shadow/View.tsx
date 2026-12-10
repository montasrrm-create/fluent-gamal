// قول ورايا, one item: hear the sentence (normal or slow), say it into the mic, see a score and the missed words.
// 70% or more = right. No mic on the device → the learner says it aloud and taps «قلتها» (verdict "done").
import { useState } from "preact/hooks";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import type { ExerciseViewProps } from "../_core/view";
import { useCapabilities } from "../_core/capabilities";
import type { ShadowItem } from "./kind";
import { checkShadow, feedback, saidAloud, type ShadowCheck } from "./check";
import { WordDiff } from "./WordDiff";
import css from "./View.module.css";

type Phase =
  | { at: "idle" }
  | { at: "listening" }
  | { at: "nothing" }
  | { at: "scored"; check: ShadowCheck; heard: string };

export const SLOW_RATE = 0.7;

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
  const caps = useCapabilities();
  const [phase, setPhase] = useState<Phase>({ at: "idle" });
  const [tries, setTries] = useState(0);
  const [solved, setSolved] = useState(false);

  const listen = async () => {
    setPhase({ at: "listening" });
    const heard = await caps.listen();
    const text = heard?.text.trim() ?? "";
    if (!text) { setPhase({ at: "nothing" }); return; }
    const check = checkShadow(item, text, tries + 1);
    setTries(tries + 1);
    setPhase({ at: "scored", check, heard: text });
    if (solved) return;   // already counted: more tries are practice only
    if (check.result.verdict === "right") setSolved(true);
    onResult(check.result);
  };
  const said = () => { setSolved(true); onResult(saidAloud()); };
  const listening = phase.at === "listening";

  return (
    <Card tone={solved ? "right" : "plain"}>
      <div data-src={__FILE__} class={css.body}>
        <p class={css.sentence} lang="en" dir="ltr">{item.en}</p>
        {item.ar && <p class={css.meaning}>{item.ar}</p>}
        <div class={css.listenRow}>
          <button type="button" class={css.btn} onClick={() => void caps.speak(item.en)}>
            <Icon name="ear" /><span>اسمع</span>
          </button>
          <button type="button" class={css.btn} onClick={() => void caps.speak(item.en, { rate: SLOW_RATE })}>
            <Icon name="snail" /><span>اسمع ببطء</span>
          </button>
        </div>
        {caps.canListen ? (
          <button type="button" class={css.mic} disabled={listening} aria-busy={listening} onClick={() => void listen()}>
            <Icon name="mic" /><span>{listening ? "بسمعك…" : "قول الجملة"}</span>
          </button>
        ) : (
          <>
            <p class={css.note}>المايك مش متاح على الجهاز ده. اسمع الجملة وقولها بصوت عالي</p>
            <button type="button" class={css.mic} disabled={solved} onClick={said}>
              <Icon name="check" /><span>قلتها</span>
            </button>
          </>
        )}
        <div aria-live="polite"><Outcome phase={phase} /></div>
      </div>
    </Card>
  );
}
