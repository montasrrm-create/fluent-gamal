// The one card box of the app: every question, story and tip sits in a Card.
import type { ReactNode } from "react";
import css from "./Card.module.css";

export function Card({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "right" | "wrong" }) {
  return <div data-src={__FILE__} className={`${css.card} ${css[tone] ?? ""}`}>{children}</div>;
}
