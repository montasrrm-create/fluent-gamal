// The sentence's words, each marked heard (hit) or missed (red). Candidate for src/ui once translate needs it too.
import type { WordMatch } from "../_core/compare";
import css from "./View.module.css";

export function WordDiff({ words }: { words: WordMatch[] }) {
  return (
    <p data-src={__FILE__} class={css.diff} lang="en" dir="ltr">
      {words.map((w, i) => (
        <span key={i} class={w.hit ? css.hit : css.missed} data-hit={w.hit ? "true" : "false"}>{w.word}</span>
      ))}
    </p>
  );
}
