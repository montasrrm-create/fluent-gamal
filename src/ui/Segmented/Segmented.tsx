// Pick one of a few values, all in sight (a radio group that looks like one bar).
import { Mixed } from "../Mixed/Mixed";
import css from "./Segmented.module.css";

export interface Segment<T> { value: T; label: string; hint: string }

export function Segmented<T extends string | number>({ name, options, value, onPick }: { name: string; options: readonly Segment<T>[]; value: T; onPick: (v: T) => void }) {
  return (
    <fieldset data-src={__FILE__} className={css.bar} aria-label={name}>
      {options.map(o => (
        <label key={o.value} className={css.option}>
          <input className={css.input} type="radio" name={name} checked={o.value === value} onChange={() => onPick(o.value)} />
          <span className={css.face}><b>{o.label}</b>{o.hint && <small><Mixed text={o.hint} /></small>}</span>
        </label>
      ))}
    </fieldset>
  );
}
