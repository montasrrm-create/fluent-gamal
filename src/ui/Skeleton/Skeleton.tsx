// Grey boxes while something loads (the page keeps its shape).
import css from "./Skeleton.module.css";

export function Skeleton({ rows = 3 }: { rows?: number }) {
  return <div data-src={__FILE__} class={css.box} aria-busy="true" aria-label="بيحمّل">{Array.from({ length: rows }, (_, i) => <span key={i} class={css.row} />)}</div>;
}
