// One English word tile (a button). In the bank it can be "used" (an empty slot that keeps the layout still);
// on the answer line it can be marked wrong after a check.
import type { ComponentChildren } from "preact";
import css from "./Tile.module.css";

export type TileState = "idle" | "used" | "wrong" | "right";

interface Props { state: TileState; onTap: () => void; disabled?: boolean; label?: string; children: ComponentChildren }

export function Tile({ state, onTap, disabled = false, label, children }: Props) {
  return (
    <button
      data-src={__FILE__}
      type="button"
      class={`${css.tile} ${css[state] ?? ""}`}
      lang="en"
      dir="ltr"
      disabled={disabled || state === "used"}
      aria-hidden={state === "used" ? "true" : undefined}
      aria-label={label}
      data-state={state}
      onClick={onTap}
    >
      {children}
    </button>
  );
}
