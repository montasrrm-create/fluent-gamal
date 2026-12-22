// The end of a lesson: what went well, what comes back later, the points, and the next step of the path.
import type { ReactNode } from "react";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import type { Summary } from "./run";
import css from "./LessonEnd.module.css";

export interface EndInfo {
  /** first time only */
  bonus: number;
  words: number;
  next: { title: string; href: string } | null;
}
interface Props { title: string; summary: Summary; info: EndInfo; onClose: () => void; children?: ReactNode }

export function LessonEnd({ title, summary, info, onClose, children }: Props) {
  const rows = [
    { n: summary.firstTry, text: "صح من أول مرة", icon: "circle-check" as const },
    { n: summary.mistakes, text: "هترجعلك في «غلطاتك»", icon: "rotate-ccw" as const },
    { n: summary.later, text: "سبتها لبعدين", icon: "bookmark" as const },
    { n: info.words, text: "كلمة هتراجعها في وقتها عشان ماتنساهاش", icon: "layers" as const },
  ].filter(r => r.n > 0);
  return (
    <section data-src={__FILE__} className={css.end} aria-live="polite">
      <span className={css.badge}><Icon name="trophy" /></span>
      <h1 className={css.title}>خلّصت «<Mixed text={title} />»</h1>
      <p className={css.points}><bdi>+{summary.points + info.bonus}</bdi> نقطة</p>
      {rows.length > 0 && <Card><ul className={css.rows}>{rows.map(r => <li key={r.text}><Icon name={r.icon} /><bdi>{r.n}</bdi> {r.text}</li>)}</ul></Card>}
      {children}
      {info.next && <LinkButton href={info.next.href} variant="primary" size="lg" block icon="chevron-left">كمّل: <Mixed text={info.next.title} /></LinkButton>}
      <Button variant={info.next ? "ghost" : "primary"} block icon="house" onClick={onClose}>ارجع للرئيسية</Button>
    </section>
  );
}
