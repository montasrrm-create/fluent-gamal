// The one card box of the app: every question, story and tip sits in a Card.
import type { ComponentChildren } from "preact";
import css from "./Card.module.css";

export function Card({ children, tone = "plain" }: { children: ComponentChildren; tone?: "plain" | "right" | "wrong" }) {
  return <div data-src={__FILE__} class={`${css.card} ${css[tone] ?? ""}`}>{children}</div>;
}
