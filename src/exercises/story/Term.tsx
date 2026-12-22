// One linked term inside the English story: a tappable word, and its Arabic meaning in a small inline bubble.
// Open/closed state belongs to the story (one bubble at a time); this only draws it.
import css from "./Term.module.css";

interface Props {
  shown: string;
  meaning: string;
  open: boolean;
  /** id of the meaning bubble (aria-controls) */
  id: string;
  onToggle: () => void;
}

export function Term({ shown, meaning, open, id, onToggle }: Props) {
  return (
    <span data-src={__FILE__} className={css.term}>
      <button
        type="button"
        className={`${css.word} ${open ? css.on : ""}`}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={onToggle}
      >
        {shown}
      </button>
      {open && (
        <span id={id} role="note" className={css.meaning} lang="ar" dir="rtl">{meaning}</span>
      )}
    </span>
  );
}
