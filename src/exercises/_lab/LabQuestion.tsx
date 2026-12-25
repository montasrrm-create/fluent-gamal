// One question of a lab, whatever its type: what is asked, the answer, the check, what the check says, and the help.
import { useState } from "react";
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Mixed, TextBlock } from "@ui/Mixed/Mixed";
import { Rich } from "@ui/Rich/Rich";
import { Why } from "@ui/Why/Why";
import type { Assessor } from "./assess";
import { ChoiceAnswer } from "./ChoiceAnswer";
import { FieldsAnswer } from "./FieldsAnswer";
import { PlaceAnswer } from "./PlaceAnswer";
import { isMulti, type Grade } from "./shared/grade";
import type { Answer, ChoiceQ, Question, WriteQ } from "./shared/types";
import { useQuestion, type QuestionState, type Saved } from "./useQuestion";
import { WriteAnswer } from "./WriteAnswer";
import css from "./Lab.module.css";

interface Props {
  q: Question;
  /** the question's key + the run: the same mix every time it is opened, another one when the lab is repeated */
  name: string;
  saved?: Saved | undefined;
  assessor: Assessor;
  onSave: (patch: Partial<Saved>) => void;
  onChecked: (grade: Grade) => void;
}

const HOW: Record<Question["type"], string> = { choice: "اختار إجابة واحدة", fields: "اكتب في كل خانة زي ما هو مكتوب في الـ documentation", match: "حط كل كارت في مكانه", order: "رتّبهم من الأول للآخر", write: "اكتب بالإنجليزي وبأسلوبك" };
const TIMES = ["", "من أول محاولة", "من تاني محاولة", "من تالت محاولة"];

/** what each option of a choice question says: the wrong pick while it is open, the right ones once it is settled */
function ChoiceNotes({ q, state }: { q: ChoiceQ; state: QuestionState }) {
  const parts = state.checked?.grade.parts ?? [], missing = state.checked?.grade.missing ?? 0;
  if (state.settled) return <>{q.options.filter(o => o.right).map(o => <div key={o.text} className={css.said}>{isMulti(q) && <TextBlock text={o.text} className={css.which} />}<Rich html={o.why} /></div>)}</>;
  const bad = parts.filter(p => !p.ok);
  return (
    <>
      {bad.map(p => <div key={p.at} className={css.said}><TextBlock text={q.options[p.at]?.text ?? ""} className={css.which} /><Rich html={p.note ?? ""} /></div>)}
      {isMulti(q) && missing > 0 && <p className={css.line}><Mixed text={`${bad.length ? "وكمان فاضل" : "اللي اخترته صح، بس فاضل"} ${missing === 1 ? "اختيار صح" : `${missing} اختيارات صح`} ماعلّمتش عليه.`} /></p>}
    </>
  );
}

function Model({ q, state }: { q: WriteQ; state: QuestionState }) {
  if (!state.settled || !(state.revealed || state.checked?.grade.ok)) return null;
  return <div className={css.model}><b>إجابة نموذجية</b><p lang="en" dir="ltr">{q.model}</p><Why html={q.why} /></div>;
}
type Outcome = "good" | "shown" | "bad";
const LOOK = { good: { box: css.good, icon: "circle-check" }, shown: { box: "", icon: "eye" }, bad: { box: css.bad, icon: "circle-x" } } as const;
function titleOf(outcome: Outcome, { tries, checked }: QuestionState): string {
  if (outcome === "good") return `صح ${TIMES[tries] ?? "بعد كام محاولة"}`;
  if (outcome === "shown") return "دي الإجابة";
  return checked?.grade.share ? "جزء صح، وجزء لسه" : "لسه مش صح";
}
/** the hint while it is wrong, the reason once it is settled; fields and pairs have their own notes beside them */
function Explained({ q, state }: { q: Exclude<Question, WriteQ>; state: QuestionState }) {
  if (q.type === "choice") return <ChoiceNotes q={q} state={state} />;
  if (!state.settled) return <Rich html={q.hint} />;
  return q.type === "order" ? <Rich html={q.why} /> : null;
}
function Said({ q, state }: { q: Exclude<Question, WriteQ>; state: QuestionState }) {
  const { checked, settled, revealed, value } = state;
  if (!checked || (q.type === "choice" && !settled && checked.value !== value)) return null;
  const outcome: Outcome = revealed ? "shown" : settled ? "good" : "bad", look = LOOK[outcome];
  return (
    <div className={`${css.result} ${look.box ?? ""}`} role="status">
      <p className={css.verdict}><Icon name={look.icon} /><b>{titleOf(outcome, state)}</b></p>
      <Explained q={q} state={state} />
    </div>
  );
}
/** a way out for someone who is stuck: a hint first, then the answer */
function Help({ q, state }: { q: Question; state: QuestionState }) {
  const [hint, setHint] = useState(false), hinted = "hint" in q && !state.checked ? q.hint : null, writing = q.type === "write";
  if (writing ? state.revealed || state.checked?.grade.ok : state.settled) return null;
  return (
    <>
      {hint && hinted && <div className={css.said}><Rich html={hinted} /></div>}
      <div className={css.help}>
        {hinted && !hint && <Button variant="ghost" icon="lightbulb" onClick={() => setHint(true)}>لمحة</Button>}
        <Button variant="ghost" icon="eye" onClick={state.reveal}>{writing ? "وريني إجابة نموذجية" : "وريني الإجابة"}</Button>
      </div>
    </>
  );
}
function CheckButton({ q, state, text, onCheck }: { q: Question; state: QuestionState; text: string; onCheck: () => void }) {
  const writing = q.type === "write";
  if (q.type === "choice" && !isMulti(q)) return null;               // a tap already answered
  if (!writing && state.settled) return null;
  const ready = writing ? text.trim() !== "" : state.filled && state.checked?.value !== state.value, again = writing && state.tries > 0;
  return <Button block variant={state.settled ? "secondary" : "primary"} busy={state.busy} disabled={!ready} icon={again ? "rotate-ccw" : "check"} onClick={onCheck}>{again ? "عدّلت؟ افحص تاني" : "راجع إجابتي"}</Button>;
}

function AnswerOf({ q, state, name, onText }: { q: Question; state: QuestionState; name: string; onText: (t: string) => void }) {
  switch (q.type) {
    case "choice": return <ChoiceAnswer q={q} state={state} name={name} />;
    case "fields": return <FieldsAnswer q={q} state={state} name={name} />;
    case "write": return <WriteAnswer q={q} state={state} onText={onText} />;
    default: return <PlaceAnswer q={q} state={state} name={name} />;
  }
}

export function LabQuestion({ q, name, saved, assessor, onSave, onChecked }: Props) {
  const state = useQuestion(q, saved, assessor, onSave), [text, setText] = useState("");
  const check = (v: Answer) => state.check(v).then(g => { onChecked(g); return g; });
  return (
    <section data-lab-question={q.type} aria-label={q.q}><Card>
      <div data-src={__FILE__} className={css.head}>
        <TextBlock text={q.q} className={css.prompt} />
        <p className={css.how}>{q.type === "choice" && isMulti(q) ? "فيه أكتر من إجابة صح: علّم عليهم كلهم" : HOW[q.type]}</p>
      </div>
      <AnswerOf q={q} state={{ ...state, check }} name={name} onText={setText} />
      <CheckButton q={q} state={state} text={text} onCheck={() => void check(q.type === "write" ? text : state.value)} />
      {q.type === "write" ? <Model q={q} state={state} /> : <Said q={q} state={state} />}
      <Help q={q} state={state} />
    </Card></section>
  );
}
