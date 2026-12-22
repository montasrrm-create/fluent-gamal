// One answer option (a button). State: idle → picked right / picked wrong / the right one revealed / dimmed.
import type { ComponentChildren } from "preact";
import { Icon } from "../Icon/Icon";
import css from "./Choice.module.css";

export type ChoiceState = "idle" | "right" | "wrong" | "dim";

interface Props { state: ChoiceState; onPick: () => void; children: ComponentChildren; lang?: "en" | "ar" }

export function Choice({ state, onPick, children, lang = "en" }: Props) {
  const mark = state === "right" ? "circle-check" : state === "wrong" ? "circle-x" : null;
  return (
    <button
      data-src={__FILE__}
      type="button"
      data-state={state}
      class={`${css.choice} ${css[state] ?? ""}`}
      lang={lang}
      dir={lang === "en" ? "ltr" : "rtl"}
      disabled={state !== "idle"}
      onClick={onPick}
    >
      <span class={css.text}>{children}</span>
      {mark && <Icon name={mark} />}
    </button>
  );
}
