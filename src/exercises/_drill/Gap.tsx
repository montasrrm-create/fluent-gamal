// The sentence with its missing part shown as a box.
import type { DrillSentence } from "./item";
import css from "./Drill.module.css";

export function Gap({ p }: { p: DrillSentence }) {
  return <p data-src={__FILE__} className={css.sentence} lang="en" dir="ltr">{p.pre}<span className={css.gap}>?</span>{p.post}</p>;
}
