// A thin progress bar: value from 0 to 1. Fills from the start side (right in Arabic).
import css from "./ProgressBar.module.css";

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div data-src={__FILE__} className={css.track} role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <div className={css.fill} style={{ inlineSize: `${pct}%` }} />
    </div>
  );
}
