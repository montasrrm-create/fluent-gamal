// A sentence word by word: words the learner got are plain, missed words are marked. Used after speaking (shadow),
// after translating (translate) and anywhere an answer is compared with a reference.
import css from "./WordDiff.module.css";

export interface DiffWord { word: string; hit: boolean }

export function WordDiff({ words, label }: { words: DiffWord[]; label?: string }) {
  return (
    <p data-src={__FILE__} className={css.diff} lang="en" dir="ltr" aria-label={label}>
      {words.map((w, i) => (
        <span key={i} className={w.hit ? css.hit : css.miss} data-hit={w.hit ? "true" : "false"}>{w.word}</span>
      ))}
    </p>
  );
}
