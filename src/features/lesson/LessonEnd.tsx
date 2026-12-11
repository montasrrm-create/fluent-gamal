// The end of a lesson: what went well, what comes back later, the points, and the way out.
import { Button } from "@ui/Button/Button";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import type { Summary } from "./run";
import css from "./LessonEnd.module.css";

export function LessonEnd({ title, summary, onClose }: { title: string; summary: Summary; onClose: () => void }) {
  const rows = [
    { n: summary.firstTry, text: "صح من أول مرة", icon: "circle-check" as const },
    { n: summary.mistakes, text: "هترجعلك في «غلطاتك»", icon: "rotate-ccw" as const },
    { n: summary.later, text: "سبتها لبعدين", icon: "bookmark" as const },
  ].filter(r => r.n > 0);
  return (
    <section data-src={__FILE__} class={css.end} aria-live="polite">
      <span class={css.badge}><Icon name="trophy" /></span>
      <h1 class={css.title}>خلّصت «{title}»</h1>
      <p class={css.points}><bdi>+{summary.points}</bdi> نقطة</p>
      {rows.length > 0 && (
        <Card>
          <ul class={css.rows}>
            {rows.map(r => <li key={r.text}><Icon name={r.icon} /><bdi>{r.n}</bdi> {r.text}</li>)}
          </ul>
        </Card>
      )}
      <Button variant="primary" size="lg" block icon="house" onClick={onClose}>ارجع للرئيسية</Button>
    </section>
  );
}
