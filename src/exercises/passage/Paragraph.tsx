// One paragraph of the passage: ordinary flowing text in which every word can be tapped. The words are spans
// with a button role (a real <button> is a box of its own: punctuation after it could wrap to the next line).
// Only one word of the whole passage is in the tab order (`rover`); arrows move between words (View).
import { memo, type KeyboardEvent } from "react";
import { pieces } from "./layout";
import type { Para } from "./shared/types";
import css from "./Paragraph.module.css";

interface Props {
  para: Para;
  index: number;
  /** unit of this paragraph that is open, or -1 */
  selected: number;
  /** token of this paragraph that Tab lands on, or -1 */
  rover: number;
  onPick: (paragraph: number, unit: number, token: number) => void;
}

function Words({ para, index, selected, rover, onPick }: Props) {
  const look = (base: string | undefined, unit: number) =>
    [base, (para.units[unit]?.tokens.length ?? 0) > 1 ? css.multi : "", unit === selected ? css.on : ""].filter(Boolean).join(" ");
  const press = (e: KeyboardEvent, unit: number, token: number) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    e.preventDefault();
    onPick(index, unit, token);
  };
  return (
    <p data-src={__FILE__} className={css.para}>
      {pieces(para).map((x, i) => {
        if (x.type === "text") return x.text;
        if (x.type === "joint") return <span key={i} className={look(css.joint, x.unit)}>{x.text}</span>;
        return (
          <span key={i} role="button" tabIndex={x.token === rover ? 0 : -1} data-w={`${index}:${x.token}`}
            className={look(css.word, x.unit)} aria-pressed={x.unit === selected}
            onClick={() => onPick(index, x.unit, x.token)} onKeyDown={e => press(e, x.unit, x.token)}>
            {x.text}
          </span>
        );
      })}
    </p>
  );
}

export const Paragraph = memo(Words);
