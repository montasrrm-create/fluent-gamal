// The end of a lab: the score, the tries, how each skill went, what is still weak and where to study it, the sources.
import { skillName, type Lab } from "@exercises/_lab/lab";
import type { LabCard } from "@schema/catalog";
import { HREF } from "@services/path/links";
import type { SkillScore } from "@services/progress/lab";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { Card } from "@ui/Card/Card";
import { EndCard } from "@ui/EndCard/EndCard";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { countedNoun } from "@ui/text/count";
import { SkillBars } from "./SkillBars";
import css from "./Lab.module.css";

export interface LabResult {
  score: number;
  best: number;
  points: number;
  questions: number;
  firstTry: number;
  tries: number;
  shown: number;
  skills: SkillScore[];
  /** lessons that teach the weak skills */
  study: { id: string; title: string }[];
  next: LabCard | null;
}
interface Props { lab: Lab; result: LabResult; onAgain: () => void; onReview: () => void }

export function LabEnd({ lab, result: r, onAgain, onReview }: Props) {
  const weak = r.skills.filter(s => s.weak);
  const lines = [`الدرجة ${r.score}%${r.best > r.score ? `، وأحسن درجة ليك ${r.best}%` : ""}`, `${r.firstTry} من ${countedNoun(r.questions, "سؤال", "أسئلة")} صح من أول محاولة`,
    `${countedNoun(r.tries, "محاولة", "محاولات")}${r.shown ? `، وشفت الإجابة ${r.shown === 1 ? "مرة" : `${r.shown} مرات`}` : ""}`];
  return (
    <div data-src={__FILE__} className={css.step}>
      <EndCard icon="trophy" title="خلّصت المهمة" lines={lines} points={r.points}>
        <Card>
          <h2 className={css.stepTitle}>مهاراتك في النشاط ده</h2>
          <SkillBars skills={r.skills} />
          <p className={css.soft}>{weak.length ? <Mixed text={`محتاجة شغل: ${weak.map(s => skillName(s.skill)).join("، ")}.`} /> : "مفيش نقطة ضعف واضحة هنا. جرّب مهمة أصعب."}</p>
          {r.study.map(l => <LinkButton key={l.id} href={HREF.lesson(l.id)} block icon="book-open">راجع: <Mixed text={l.title} /></LinkButton>)}
        </Card>
        {r.next && <LinkButton href={HREF.lab(r.next.id)} variant="primary" block icon="chevron-left">اللي بعده: <Mixed text={r.next.title} /></LinkButton>}
        <Button block icon="eye" onClick={onReview}>راجع إجاباتك</Button>
        <Button block icon="rotate-ccw" onClick={onAgain}>حلّه من الأول</Button>
        <LinkButton href={HREF.labs} block icon="layers">كل التطبيقات العملية</LinkButton>
      </EndCard>
      <div className={css.sources}>
        <b>المصادر</b>
        <ul>{lab.sources.map(s => <li key={s.url}><a href={s.url} target="_blank" rel="noopener"><Icon name="book-open" /><Mixed text={s.label} /></a></li>)}</ul>
        <p className={css.soft}><Mixed text={`الإجابات اتراجعت على المصادر يوم ${lab.checked}. لو الصفحة اتغيّرت بعدها، كلام الصفحة هو الأصح.`} /></p>
      </div>
    </div>
  );
}
