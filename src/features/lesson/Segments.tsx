// The lesson's progress as one segment per screen; an opened one is a button that goes back to it.
import css from "./Segments.module.css";

interface Props { names: string[]; step: number; reached: number; finished: boolean; onGo: (step: number) => void }

export function Segments({ names, step, reached, finished, onGo }: Props) {
  return (
    <nav data-src={__FILE__} className={css.bar} aria-label="خطوات الدرس">
      {names.map((name, i) => (
        <button key={i} type="button" className={`${css.seg} ${finished || i < reached ? css.done : ""} ${!finished && i === step ? css.now : ""}`}
          disabled={finished || i > reached} aria-label={name} aria-current={!finished && i === step ? "step" : undefined} title={name} onClick={() => onGo(i)} />
      ))}
    </nav>
  );
}
