// One multiple-choice question outside a lesson (review, the level test): instruction, passage, listening, the
// options in random order. Answers once; the right option is always shown afterwards.
import { useEffect, useMemo, useState } from "react";
import type { McqMistake } from "@schema/mistake";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { Mixed } from "@ui/Mixed/Mixed";
import { directionOf } from "@ui/text/direction";
import { useCapabilities } from "../_core/capabilities";
import { shuffle } from "../_core/random";
import { SpeakButton } from "../_core/SpeakButton";
import css from "./Mcq.module.css";

interface Props { q: McqMistake; answered: boolean; onAnswer: (right: boolean) => void }

/** the question; a run of underscores is the missing part */
function Question({ q }: { q: string }) {
  const [before = "", after] = q.split(/_{2,}/), dir = directionOf(q);
  return (
    <p className={css.question} lang={dir === "rtl" ? "ar" : "en"} dir={dir}>
      <Mixed text={before} dir={dir} />{after !== undefined && <><span className={css.gap}>?</span><Mixed text={after} dir={dir} /></>}
    </p>
  );
}

export function Mcq({ q, answered, onAnswer }: Props) {
  const { speak } = useCapabilities();
  const options = useMemo(() => shuffle(q.opts), []);
  const [picked, setPicked] = useState<string | null>(null);
  const listen = q.listen && q.say ? q.say : null;
  useEffect(() => { if (listen) void speak(listen); }, []);   // hearing it is the question
  const state = (o: string): ChoiceState => (!answered ? "idle" : o === q.a ? "right" : o === picked ? "wrong" : "dim");
  return (
    <div data-src={__FILE__} className={css.stack}>
      {q.text && <p className={css.passage} lang="en" dir="ltr">{q.text}</p>}
      {listen && <div className={css.row}><SpeakButton text={listen} look="button" /><SpeakButton text={listen} look="button" slow /></div>}
      <Question q={q.q} />
      {options.map(o => (
        <Choice key={o} state={state(o)} text={o} onPick={() => { setPicked(o); onAnswer(o === q.a); }} />
      ))}
    </div>
  );
}
