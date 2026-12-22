// The end of a round: a badge, a title, one line, points, then what to do next (children).
import type { ComponentChildren } from "preact";
import { Icon, type IconName } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import css from "./EndCard.module.css";

export function EndCard({ icon, title, lines, points = 0, children }: { icon: IconName; title: string; lines: string[]; points?: number; children: ComponentChildren }) {
  return (
    <section data-src={__FILE__} class={css.end} aria-live="polite">
      <span class={css.badge}><Icon name={icon} /></span>
      <h1 class={css.title}><Mixed text={title} /></h1>
      {lines.map(l => <p key={l} class={css.line}><Mixed text={l} /></p>)}
      {points > 0 && <p class={css.points}><bdi>+{points}</bdi> نقطة</p>}
      {children}
    </section>
  );
}
