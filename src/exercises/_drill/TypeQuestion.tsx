// اكتبها إنت: type the missing words. Contractions count as the same answer (won't = will not).
import { useState } from "react";
import { Button } from "@ui/Button/Button";
import { Mixed } from "@ui/Mixed/Mixed";
import { normalizeTyped, type DrillSentence } from "./item";
import { Gap } from "./Gap";
import css from "./Drill.module.css";

interface Props { p: DrillSentence; answered: boolean; onAnswer: (good: boolean, gaveUp?: boolean) => void }

const firstLetters = (s: string) => s.split(" ").map(w => `${w.charAt(0)}…`).join(" ");

export function TypeQuestion({ p, answered, onAnswer }: Props) {
  const [text, setText] = useState(""), [hint, setHint] = useState(false);
  const check = () => { if (text.trim() && !answered) onAnswer(normalizeTyped(text) === normalizeTyped(p.answer)); };
  return (
    <form data-src={__FILE__} className={css.stack} onSubmit={e => { e.preventDefault(); check(); }}>
      <Gap p={p} />
      {p.ar && <p className={css.hint}>المعنى: <Mixed text={p.ar} /></p>}
      <input className={css.input} lang="en" dir="ltr" value={text} readOnly={answered} aria-label="الكلمة الناقصة"
        placeholder="اكتب الكلمة الناقصة" autoComplete="off" autoCapitalize="off" spellCheck={false} onChange={e => setText(e.currentTarget.value)} />
      {!answered && (
        <>
          <Button variant="primary" block onClick={check}>تأكد</Button>
          <div className={css.row}>
            {hint ? <p className={css.hint}>بتبدأ بـ: <b lang="en" dir="ltr">{firstLetters(p.answer)}</b></p>
              : <Button variant="ghost" icon="lightbulb" onClick={() => setHint(true)}>لمحة</Button>}
            <Button variant="ghost" icon="eye" onClick={() => onAnswer(false, true)}>مش عارف، وريني الإجابة</Button>
          </div>
        </>
      )}
    </form>
  );
}
