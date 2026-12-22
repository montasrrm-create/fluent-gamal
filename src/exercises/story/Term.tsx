// One word of the story that has a meaning: softly shaded, tappable. Tapping changes its colour only, never its size,
// so the sentence stays exactly where it is; the meaning shows in _core/MeaningCard. A span, not a <button>: a button is
// a box of its own, and the comma after it could drop to the next line.
import type { KeyboardEvent, MouseEvent } from "react";
import css from "./Term.module.css";

interface Props { shown: string; open: boolean; onPick: (tapped: Element) => void }

export function Term({ shown, open, onPick }: Props) {
  const press = (e: KeyboardEvent) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onPick(e.currentTarget);
  };
  return (
    <span data-src={__FILE__} role="button" tabIndex={0} aria-pressed={open} className={open ? `${css.word} ${css.on}` : css.word}
      onClick={(e: MouseEvent) => onPick(e.currentTarget)} onKeyDown={press}>
      {shown}
    </span>
  );
}
