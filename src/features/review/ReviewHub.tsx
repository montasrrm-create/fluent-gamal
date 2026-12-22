// المراجعة: what is waiting — mistakes, exercises left for later, words due today. The most useful one is gold.
import type { ReactNode } from "react";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon, type IconName } from "@ui/Icon/Icon";
import { countedNoun } from "@ui/text/count";
import css from "./ReviewHub.module.css";

export type Session = "mistakes" | "later" | "words" | "all-words";
export interface Waiting { mistakes: number; later: number; due: number; words: number }

interface PartProps { icon: IconName; title: string; children: ReactNode; action?: { text: ReactNode; main: boolean; go: () => void } | undefined }

function Part({ icon, title, children, action }: PartProps) {
  return (
    <Card>
      <div className={css.part}>
        <span className={css.icon}><Icon name={icon} /></span>
        <div className={css.body}><h2 className={css.title}>{title}</h2><p className={css.hint}>{children}</p></div>
        {action && <div className={css.action}><Button block variant={action.main ? "primary" : "secondary"} onClick={action.go}>{action.text}</Button></div>}
      </div>
    </Card>
  );
}

function mostUseful(w: Waiting): Session | null {
  if (w.mistakes) return "mistakes";
  return w.due ? "words" : w.later ? "later" : null;
}
function wordsText(w: Waiting): ReactNode {
  if (w.due) return <>{countedNoun(w.due, "كلمة", "كلمات")} ميعاد مراجعتها النهارده.</>;
  return w.words ? "مفيش كلمات ميعادها النهارده. ارجع بكرة." : "خلّص أول درس والكلمات هتظهر هنا.";
}
/** 2–10 take a plural noun, which the pronouns after it must follow (feminine singular for things) */
const isPlural = (n: number) => n >= 2 && n <= 10;

function mistakesText(n: number): ReactNode {
  if (!n) return "مفيش غلطات مستنياك. أي سؤال تغلط فيه هييجي هنا.";
  const rest = isPlural(n) ? "غلطت فيها. هنسألهالك لحد ما تجاوبها صح مرتين." : "غلطت فيه. هنسألهولك لحد ما تجاوبه صح مرتين.";
  return <>{countedNoun(n, "سؤال", "أسئلة")} {rest}</>;
}
function laterText(n: number): ReactNode {
  if (!n) return "أي تمرين تتخطّاه أو تدوس فيه «وريني الإجابة» هيستناك هنا، فاتخطّى وإنت مرتاح.";
  const rest = isPlural(n) ? "عدّيتها أو دوست فيها «وريني الإجابة». مستنياك هنا وقت ما تحب." : "عدّيته أو دوست فيه «وريني الإجابة». مستنيك هنا وقت ما تحب.";
  return <>{countedNoun(n, "تمرين", "تمارين")} {rest}</>;
}

export function ReviewHub({ waiting: w, onStart }: { waiting: Waiting; onStart: (s: Session) => void }) {
  const first = mostUseful(w);
  const go = (s: Session, text: ReactNode) => ({ text, main: s === first, go: () => onStart(s) });
  const words = w.due ? go("words", "راجع الكلمات") : w.words ? go("all-words", <>راجع كل الكلمات (<bdi>{w.words}</bdi>)</>) : undefined;
  return (
    <div data-src={__FILE__} className={css.hub}>
      <Part icon="repeat-2" title="غلطاتك" action={w.mistakes ? go("mistakes", "راجع غلطاتك") : undefined}>
        {mistakesText(w.mistakes)}
      </Part>
      <Part icon="bookmark" title="سبتها لبعدين" action={w.later ? go("later", "اتمرّن عليهم") : undefined}>
        {laterText(w.later)}
      </Part>
      <Part icon="layers" title="الكلمات" action={words}>
        {wordsText(w)}
      </Part>
    </div>
  );
}
