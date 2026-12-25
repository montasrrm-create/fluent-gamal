// A form: one short answer per row. After a check every row says whether it is right, and why.
import { Icon } from "@ui/Icon/Icon";
import { Mixed, TextBlock } from "@ui/Mixed/Mixed";
import { Rich } from "@ui/Rich/Rich";
import { directionOf } from "@ui/text/direction";
import type { Part } from "./shared/grade";
import type { FieldsQ } from "./shared/types";
import type { QuestionState } from "./useQuestion";
import css from "./Lab.module.css";

/** the row's label; a run of underscores is where the answer goes */
function Label({ text, id }: { text: string; id: string }) {
  const [before = "", after] = text.split(/_{3,}/), dir = directionOf(text);
  if (after === undefined) return <label htmlFor={id}><TextBlock text={text} as="span" className={css.label} /></label>;
  return <label htmlFor={id} className={css.codeLabel} dir={dir} lang={dir === "ltr" ? "en" : "ar"}><Mixed text={before} dir={dir} /><span className={css.gap}>?</span><Mixed text={after} dir={dir} /></label>;
}

const RIGHT = { box: css.right, note: css.noteOk, icon: "circle-check", name: "صح" } as const, WRONG = { box: css.wrong, note: css.noteBad, icon: "circle-x", name: "غلط" } as const;
interface RowProps { id: string; label: string; value: string; part: Part | undefined; state: QuestionState; onText: (text: string) => void }
function Row({ id, label, value, part, state, onText }: RowProps) {
  const verdict = !part ? null : part.ok || state.revealed ? RIGHT : WRONG;
  return (
    <div className={css.field}>
      <Label text={label} id={id} />
      <span className={`${css.inputBox} ${verdict?.box ?? ""}`}>
        <input id={id} className={css.input} value={value} lang="en" dir="ltr" disabled={state.settled} autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
          aria-invalid={verdict === WRONG || undefined} onChange={e => onText(e.currentTarget.value)} />
        {verdict && <Icon name={verdict.icon} label={verdict.name} />}
      </span>
      {part?.note && <div className={verdict?.note} role="status"><Rich html={part.note} /></div>}
    </div>
  );
}

export function FieldsAnswer({ q, state, name }: { q: FieldsQ; state: QuestionState; name: string }) {
  const { value, checked } = state, textsOf = (v: unknown): string[] => q.fields.map((_f, i) => { const x: unknown = Array.isArray(v) ? v[i] : ""; return typeof x === "string" ? x : ""; });
  const values = textsOf(value), judged = textsOf(checked?.value);
  return (
    <div data-src={__FILE__} className={css.stack}>
      {q.fields.map((f, i) => (
        <Row key={f.label} id={`${name}-${i}`} label={f.label} value={values[i] ?? ""} part={judged[i] === values[i] ? checked?.grade.parts[i] : undefined} state={state}
          onText={text => state.change(values.map((x, k) => (k === i ? text : x)))} />
      ))}
    </div>
  );
}
