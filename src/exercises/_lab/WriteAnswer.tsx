// A short written answer and its rubric: which criteria were found and what to add. It can be improved and checked again
// as often as they like. Checked by rules it looks for words, and the learner is told so.
import { useEffect, useRef, useState } from "react";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { Rich } from "@ui/Rich/Rich";
import { directionOf } from "@ui/text/direction";
import { countedNoun } from "@ui/text/count";
import { countWords, type Grade } from "./shared/grade";
import type { WriteQ } from "./shared/types";
import type { QuestionState } from "./useQuestion";
import css from "./Lab.module.css";

const SAVE_AFTER_MS = 400;

function Rubric({ q, grade }: { q: WriteQ; grade: Grade }) {
  return (
    <ul className={css.rubric}>
      {q.criteria.map((c, i) => {
        const part = grade.parts[i];
        return (
          <li key={c.name}>
            <p className={part?.ok ? css.met : css.unmet}><Icon name={part?.ok ? "circle-check" : "circle-x"} label={part?.ok ? "اتحقق" : "ناقص"} /><Mixed text={c.name} /></p>
            {part?.note && <div className={css.tip}><Rich html={part.note} /></div>}
          </li>
        );
      })}
    </ul>
  );
}

export function WriteAnswer({ q, state, onText }: { q: WriteQ; state: QuestionState; onText: (text: string) => void }) {
  const [text, setText] = useState(typeof state.value === "string" ? state.value : ""), latest = useRef({ text, saved: text, change: state.change });
  latest.current.text = text;
  latest.current.change = state.change;
  const { checked } = state, words = countWords(text), short = checked?.grade.short;
  // saved a moment after the last letter, and at once when the page is left
  const keep = () => { const l = latest.current; if (l.text !== l.saved) { l.saved = l.text; l.change(l.text); } };
  useEffect(() => { onText(text); const t = setTimeout(keep, SAVE_AFTER_MS); return () => clearTimeout(t); }, [text]);
  useEffect(() => { addEventListener("pagehide", keep); return () => { removeEventListener("pagehide", keep); keep(); }; }, []);
  return (
    <div data-src={__FILE__} className={css.stack}>
      <textarea className={css.textarea} rows={6} lang="en" dir={text ? directionOf(text) : "rtl"} value={text} placeholder="اكتب بالإنجليزي…" aria-label="إجابتك" spellCheck={false}
        onChange={e => setText(e.currentTarget.value)} />
      <p className={css.count}><Mixed text={words >= q.words ? countedNoun(words, "كلمة", "كلمات") : `${words} من ${q.words} كلمة على الأقل`} /></p>
      {short ? <p className={css.count} role="status"><Mixed text={`لسه بدري على الفحص: زوّد ${countedNoun(short, "كلمة", "كلمات")} بالإنجليزي.`} /></p> : null}
      {checked && !short && (
        <div role="status" className={css.stack}>
          <Rubric q={q} grade={checked.grade} />
          {checked.byRules && <p className={css.fine}><Icon name="info" /><span>الفحص ده بيدوّر على كلمات ومصطلحات معيّنة في كلامك، ومابيفهمش المعنى ولا بيصحح القواعد. ممكن تكون شرحت الفكرة صح بكلمات تانية: قارن بالإجابة النموذجية واحكم بنفسك.</span></p>}
        </div>
      )}
    </div>
  );
}
