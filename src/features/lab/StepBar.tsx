// The steps of a lab: one segment each, gold when finished. An opened step is a button that goes back to it.
import css from "./StepBar.module.css";

interface Props { names: string[]; step: number; reached: number; onGo: (step: number) => void }

export function StepBar({ names, step, reached, onGo }: Props) {
  return (
    <nav data-src={__FILE__} className={css.bar} aria-label="خطوات النشاط">
      {names.map((name, i) => (
        <button key={i} type="button" className={`${css.seg} ${i < reached ? css.done : ""} ${i === step ? css.now : ""}`} disabled={i > reached}
          aria-label={name} title={name} aria-current={i === step ? "step" : undefined} onClick={() => onGo(i)} />
      ))}
    </nav>
  );
}
