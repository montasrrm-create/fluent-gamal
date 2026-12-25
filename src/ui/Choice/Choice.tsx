// One answer option (a button). State: idle → picked right / picked wrong / the right one revealed / dimmed.
// Where several can be right they are ticked first and checked together: picked, and picked-wrong after a check (still open).
import { Icon } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import { directionOf } from "../text/direction";
import css from "./Choice.module.css";

export type ChoiceState = "idle" | "right" | "wrong" | "dim" | "picked" | "picked-wrong";
const MARK = { right: "circle-check", wrong: "circle-x", picked: "check", "picked-wrong": "circle-x", idle: null, dim: null } as const;

interface Props { state: ChoiceState; onPick: () => void; text: string }

export function Choice({ state, onPick, text }: Props) {
  const dir = /[\u0600-\u06FF]/.test(text) ? directionOf(text) : "ltr";   // a price or a number lines up with the English answers around it
  const mark = MARK[state], ticked = state === "picked" || state === "picked-wrong";
  return (
    <button
      data-src={__FILE__}
      type="button"
      data-state={state}
      className={`${css.choice} ${css[state === "picked-wrong" ? "wrong" : state] ?? ""}`}
      lang={dir === "rtl" ? "ar" : "en"}
      dir={dir}
      aria-pressed={ticked || undefined}
      disabled={state !== "idle" && !ticked}
      onClick={onPick}
    >
      <span className={css.text}><Mixed text={text} dir={dir} /></span>
      {mark && <Icon name={mark} />}
    </button>
  );
}
