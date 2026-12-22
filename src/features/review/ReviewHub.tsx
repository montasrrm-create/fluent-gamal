// المراجعة: what is waiting — mistakes, exercises left for later, words due today. The most useful one is gold.
import type { ComponentChildren } from "preact";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon, type IconName } from "@ui/Icon/Icon";
import css from "./ReviewHub.module.css";

export type Session = "mistakes" | "later" | "words" | "all-words";
export interface Waiting { mistakes: number; later: number; due: number; words: number }

interface PartProps { icon: IconName; title: string; children: ComponentChildren; action?: { text: ComponentChildren; main: boolean; go: () => void } | undefined }

function Part({ icon, title, children, action }: PartProps) {
  return (
    <Card>
      <div class={css.part}>
        <span class={css.icon}><Icon name={icon} /></span>
        <div class={css.body}><h2 class={css.title}>{title}</h2><p class={css.hint}>{children}</p></div>
        {action && <div class={css.action}><Button block variant={action.main ? "primary" : "secondary"} onClick={action.go}>{action.text}</Button></div>}
      </div>
    </Card>
  );
}

function mostUseful(w: Waiting): Session | null {
  if (w.mistakes) return "mistakes";
  return w.due ? "words" : w.later ? "later" : null;
}
function wordsText(w: Waiting): ComponentChildren {
  if (w.due) return <><bdi>{w.due}</bdi> كلمة ميعاد مراجعتها النهارده.</>;
  return w.words ? "مفيش كلمات ميعادها النهارده. ارجع بكرة." : "خلّص أول درس والكلمات هتظهر هنا.";
}
const laterText = (n: number): ComponentChildren =>
  (n ? <><bdi>{n}</bdi> {n >= 2 && n <= 10 ? "تمارين" : "تمرين"} عدّيته أو دوست فيه «مش عارف». مستنيينك هنا وقت ما تحب.</>
    : "أي تمرين تتخطّاه أو تدوس فيه «مش عارف» هيستناك هنا، فاتخطّى وإنت مرتاح.");

export function ReviewHub({ waiting: w, onStart }: { waiting: Waiting; onStart: (s: Session) => void }) {
  const first = mostUseful(w);
  const go = (s: Session, text: ComponentChildren) => ({ text, main: s === first, go: () => onStart(s) });
  const words = w.due ? go("words", "راجع الكلمات") : w.words ? go("all-words", <>راجع كل الكلمات (<bdi>{w.words}</bdi>)</>) : undefined;
  return (
    <div data-src={__FILE__} class={css.hub}>
      <Part icon="repeat-2" title="غلطاتك" action={w.mistakes ? go("mistakes", "راجع غلطاتك") : undefined}>
        {w.mistakes ? <><bdi>{w.mistakes}</bdi> سؤال غلطت فيه. هنسألهولك لحد ما تجاوبه صح مرتين.</> : "مفيش غلطات مستنياك. أي سؤال تغلط فيه هييجي هنا."}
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
