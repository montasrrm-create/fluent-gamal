// The sentence with its missing part shown as a box.
import { optionLabel, type DrillSentence } from "./item";
import css from "./Drill.module.css";

/** once answered the box holds the right words, so the sentence is read whole where the learner is looking */
export function Gap({ p, answered }: { p: DrillSentence; answered: boolean }) {
  return <p data-src={__FILE__} className={css.sentence} lang="en" dir="ltr">{p.pre}<span className={css.gap}>{answered ? optionLabel(p.answer) : "?"}</span>{p.post}</p>;
}
