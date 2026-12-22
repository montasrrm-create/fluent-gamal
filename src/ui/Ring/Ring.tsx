// A ring that fills with progress (0 to 1), with anything in the middle.
import type { ComponentChildren } from "preact";
import css from "./Ring.module.css";

const R = 20, AROUND = 2 * Math.PI * R;

export function Ring({ value, label, children }: { value: number; label: string; children: ComponentChildren }) {
  const part = Math.min(1, Math.max(0, value));
  return (
    <span data-src={__FILE__} class={css.ring} role="img" aria-label={label}>
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle class={css.track} cx="24" cy="24" r={R} />
        <circle class={css.fill} cx="24" cy="24" r={R} stroke-dasharray={`${AROUND * part} ${AROUND}`} />
      </svg>
      <b aria-hidden="true">{children}</b>
    </span>
  );
}
