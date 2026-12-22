// One answer option (a button). State: idle → picked right / picked wrong / the right one revealed / dimmed.
import { Icon } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import { directionOf } from "../text/direction";
import css from "./Choice.module.css";

export type ChoiceState = "idle" | "right" | "wrong" | "dim";

interface Props { state: ChoiceState; onPick: () => void; text: string }

export function Choice({ state, onPick, text }: Props) {
  const dir = /[\u0600-\u06FF]/.test(text) ? directionOf(text) : "ltr";   // a price or a number lines up with the English answers around it
  const mark = state === "right" ? "circle-check" : state === "wrong" ? "circle-x" : null;
  return (
    <button
      data-src={__FILE__}
      type="button"
      data-state={state}
      className={`${css.choice} ${css[state] ?? ""}`}
      lang={dir === "rtl" ? "ar" : "en"}
      dir={dir}
      disabled={state !== "idle"}
      onClick={onPick}
    >
      <span className={css.text}><Mixed text={text} dir={dir} /></span>
      {mark && <Icon name={mark} />}
    </button>
  );
}
