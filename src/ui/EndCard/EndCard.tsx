// The end of a round: a badge, a title, one line, points, then what to do next (children).
import type { ReactNode } from "react";
import { Icon, type IconName } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import css from "./EndCard.module.css";

export function EndCard({ icon, title, lines, points = 0, children }: { icon: IconName; title: string; lines: string[]; points?: number; children: ReactNode }) {
  return (
    <section data-src={__FILE__} className={css.end} aria-live="polite">
      <span className={css.badge}><Icon name={icon} /></span>
      <h1 className={css.title}><Mixed text={title} /></h1>
      {lines.map(l => <p key={l} className={css.line}><Mixed text={l} /></p>)}
      {points > 0 && <p className={css.points}><bdi>+{points}</bdi> نقطة</p>}
      {children}
    </section>
  );
}
