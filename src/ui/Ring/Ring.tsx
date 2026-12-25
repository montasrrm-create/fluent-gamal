// A ring that fills with progress (0 to 1), with anything in the middle.
import type { ReactNode } from "react";
import css from "./Ring.module.css";

const R = 20, AROUND = 2 * Math.PI * R;

export function Ring({ value, label, children }: { value: number; label: string; children: ReactNode }) {
  const part = Math.min(1, Math.max(0, value));
  return (
    <span data-src={__FILE__} data-overlap className={css.ring} role="img" aria-label={label}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle className={css.track} cx="24" cy="24" r={R} />
        <circle className={css.fill} cx="24" cy="24" r={R} strokeDasharray={`${AROUND * part} ${AROUND}`} />
      </svg>
      <b aria-hidden="true">{children}</b>
    </span>
  );
}
