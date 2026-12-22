// The microphone, the same in every exercise. Five states, each with its own look, so nobody has to guess:
//   off     → a mic and what to do («قول الجملة»)
//   asking  → the browser is opening the mic (and may be asking for permission): "wait", so a spinner
//   open    → the mic is live: moving sound bars and «اتكلم، سامعك». Never a spinner: a spinner says "wait", this says "talk"
//   working → the learner has finished and the speech is being turned into text: only here a spinner is true
import { Button } from "@ui/Button/Button";
import type { MicState } from "./useListen";
import css from "./MicButton.module.css";

const Bars = () => <span className={css.bars} aria-hidden="true"><i /><i /><i /><i /></span>;

const WORDS: Partial<Record<MicState, string>> = { asking: "بفتح المايك…", open: "اتكلم، سامعك", working: "بشوف قلت إيه…" };
const TIP: Partial<Record<MicState, string>> = { asking: "لو ظهرت رسالة من المتصفح، اسمح بالمايك", open: "لما تخلّص كلام دوس هنا تاني" };

interface Props {
  state: MicState;
  onTap: () => void;
  /** the exercise is already answered: another try is an extra, «كمّل» is the main button now */
  extra?: boolean;
  /** the words on the big button; without them it is a round mic beside a text box */
  children?: string;
}

export function MicButton({ state, onTap, extra = false, children }: Props) {
  const open = state === "open", busy = state === "asking" || state === "working";
  if (children === undefined) {
    return <Button icon="mic" art={open ? <Bars /> : undefined} label={open ? "خلّصت كلام" : "اتكلم"} pressed={open} busy={busy} onClick={onTap} />;
  }
  return (
    <div data-src={__FILE__} className={css.mic}>
      <Button variant={extra ? "secondary" : "primary"} size="lg" block icon="mic" art={open ? <Bars /> : undefined} pressed={open} busy={busy} onClick={onTap}>
        {WORDS[state] ?? children}
      </Button>
      {TIP[state] && <p className={css.tip}>{TIP[state]}</p>}
    </div>
  );
}
