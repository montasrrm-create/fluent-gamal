// The app's button. Every action in every type and page uses it, so one change here restyles them all.
//   primary   → the main action of a card (gold): «قول الجملة», «خلصت القصة»
//   secondary → other actions (outlined): «اسمع», «قارن بالأصلية»
//   ghost     → quiet actions without a box: «لمحة», «وريني الإجابة»
// Icon-only buttons need `label` (read by screen readers).
import type { ReactNode } from "react";
import { Icon, type IconName } from "../Icon/Icon";
import css from "./Button.module.css";

export interface ButtonProps {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  /** full width of its container */
  block?: boolean;
  icon?: IconName;
  /** a live picture in the place of the icon (the bars of an open microphone) */
  art?: ReactNode;
  /** for icon-only buttons and when the visible text is not enough */
  label?: string;
  /** waiting for something (sending, checking…): shows a spinner, ignores taps */
  busy?: boolean;
  /** toggle buttons (play/stop) */
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children?: ReactNode;
}

/** the class list for a button's look */
function classes(p: ButtonProps): string {
  return [css.button, css[p.variant ?? "secondary"], p.size === "lg" && css.lg, p.size === "sm" && css.sm, p.block && css.block, !p.children && css.iconOnly]
    .filter(Boolean).join(" ");
}

export function Button(p: ButtonProps) {
  const busy = p.busy ?? false;
  return (
    <button
      data-src={__FILE__}
      type="button"
      className={classes(p)}
      aria-label={p.label}
      aria-busy={busy || undefined}
      aria-pressed={p.pressed}
      disabled={(p.disabled ?? false) || busy}
      onClick={p.onClick}
    >
      {busy ? <span className={css.spin} aria-hidden="true" /> : p.art ?? (p.icon && <Icon name={p.icon} />)}
      {p.children && <span className={css.text}>{p.children}</span>}
    </button>
  );
}
