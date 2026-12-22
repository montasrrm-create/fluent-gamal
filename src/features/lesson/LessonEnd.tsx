// The end of a lesson: what went well, what comes back later, the points, and the next step of the path.
import type { ReactNode } from "react";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { countedNoun } from "@ui/text/count";
import type { Summary } from "./run";
import css from "./LessonEnd.module.css";

export interface EndInfo {
  /** first time only */
  bonus: number;
  words: number;
  /** what review now holds from this lesson, counted the way review counts it */
  waiting?: { mistakes: number; later: number } | undefined;
  next: { title: string; href: string } | null;
}
interface Props { title: string; summary: Summary; info: EndInfo; onClose: () => void; children?: ReactNode }

export function LessonEnd({ title, summary, info, onClose, children }: Props) {
  const words = countedNoun(info.words, "كلمة", "كلمات");
  const waiting = info.waiting ?? summary;
  const rows = [
    { n: summary.firstTry, text: `${summary.firstTry} صح من أول مرة`, icon: "circle-check" as const },
    { n: waiting.mistakes, text: `${countedNoun(waiting.mistakes, "سؤال", "أسئلة")} في «غلطاتك»`, icon: "rotate-ccw" as const },
    { n: waiting.later, text: `${countedNoun(waiting.later, "تمرين", "تمارين")} في «سبتها لبعدين»`, icon: "bookmark" as const },
    { n: info.words, text: `${words} هتراجعها في وقتها عشان ماتنساهاش`, icon: "layers" as const },
  ].filter(r => r.n > 0);
  return (
    <section data-src={__FILE__} className={css.end} aria-live="polite">
      <span className={css.badge}><Icon name="trophy" /></span>
      {/* the lesson's name gets its own line: it is often English and would break around quote marks */}
      <h1 className={css.title}>خلّصت الدرس</h1>
      <p className={css.name}><Mixed text={title} /></p>
      <p className={css.points}><bdi>+{summary.points + info.bonus}</bdi> نقطة</p>
      {rows.length > 0 && <Card><ul className={css.rows}>{rows.map(r => <li key={r.text}><Icon name={r.icon} /><span><Mixed text={r.text} /></span></li>)}</ul></Card>}
      {children}
      {info.next && <LinkButton href={info.next.href} variant="primary" size="lg" block icon="chevron-left">كمّل: <Mixed text={info.next.title} /></LinkButton>}
      <Button variant={info.next ? "ghost" : "primary"} block icon="house" onClick={onClose}>ارجع للرئيسية</Button>
    </section>
  );
}
