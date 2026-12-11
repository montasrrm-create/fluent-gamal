// The app's button. Every action in every type and page uses it, so one change here restyles them all.
//   primary   → the main action of a card (gold): «قول الجملة», «خلصت القصة»
//   secondary → other actions (outlined): «اسمع», «قارن بالأصلية»
//   ghost     → quiet actions without a box: «لمحة», «مش عارف»
// Icon-only buttons need `label` (read by screen readers).
import type { ComponentChildren } from "preact";
import { Icon, type IconName } from "../Icon/Icon";
import css from "./Button.module.css";

export interface ButtonProps {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "lg";
  /** full width of its container */
  block?: boolean;
  icon?: IconName;
  /** for icon-only buttons and when the visible text is not enough */
  label?: string;
  /** working (listening, checking…): shows a spinner, ignores taps */
  busy?: boolean;
  /** toggle buttons (play/stop) */
  pressed?: boolean;
  disabled?: boolean;
  onClick: () => void;
  children?: ComponentChildren;
}

/** the class list for a button's look */
function classes(p: ButtonProps): string {
  return [css.button, css[p.variant ?? "secondary"], p.size === "lg" && css.lg, p.block && css.block, !p.children && css.iconOnly]
    .filter(Boolean).join(" ");
}

export function Button(p: ButtonProps) {
  const busy = p.busy ?? false;
  return (
    <button
      data-src={__FILE__}
      type="button"
      class={classes(p)}
      aria-label={p.label}
      aria-busy={busy || undefined}
      aria-pressed={p.pressed}
      disabled={(p.disabled ?? false) || busy}
      onClick={p.onClick}
    >
      {busy ? <span class={css.spin} aria-hidden="true" /> : p.icon && <Icon name={p.icon} />}
      {p.children && <span class={css.text}>{p.children}</span>}
    </button>
  );
}
