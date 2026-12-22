// One multiple-choice question outside a lesson (review, the level test): instruction, passage, listening, the
// options in random order. Answers once; the right option is always shown afterwards.
import { useEffect, useMemo, useState } from "preact/hooks";
import type { McqMistake } from "@schema/mistake";
import { Choice, type ChoiceState } from "@ui/Choice/Choice";
import { Mixed } from "@ui/Mixed/Mixed";
import { useCapabilities } from "../_core/capabilities";
import { ARABIC } from "@schema/text";
import { shuffle } from "../_core/random";
import { SpeakButton } from "../_core/SpeakButton";
import css from "./Mcq.module.css";

interface Props { q: McqMistake; answered: boolean; onAnswer: (right: boolean) => void }

/** the question; a run of underscores is the missing part */
function Question({ q }: { q: string }) {
  const [before = "", after] = q.split(/_{2,}/), arabic = ARABIC.test(q);
  return (
    <p class={css.question} lang={arabic ? "ar" : "en"} dir={arabic ? "rtl" : "ltr"}>
      {arabic ? <Mixed text={before} /> : before}{after !== undefined && <><span class={css.gap}>?</span>{after}</>}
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
    <div data-src={__FILE__} class={css.stack}>
      {q.text && <p class={css.passage} lang="en" dir="ltr">{q.text}</p>}
      {listen && <div class={css.row}><SpeakButton text={listen} look="button" /><SpeakButton text={listen} look="button" slow /></div>}
      <Question q={q.q} />
      {options.map(o => (
        <Choice key={o} state={state(o)} lang={ARABIC.test(o) ? "ar" : "en"} onPick={() => { setPicked(o); onAnswer(o === q.a); }}>{o}</Choice>
      ))}
    </div>
  );
}
