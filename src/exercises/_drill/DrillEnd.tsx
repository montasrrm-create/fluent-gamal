// The end of a round: accuracy at the first try, the longest combo, the points and the unit's stars.
import { Button } from "@ui/Button/Button";
import { Icon } from "@ui/Icon/Icon";
import { Stars } from "@ui/Stars/Stars";
import css from "./Drill.module.css";

export interface DrillResult { accuracy: number; bestCombo: number; points: number; stars: number | null }
interface Props { result: DrillResult; onAgain?: (() => void) | undefined; onDone: () => void }

const TITLE = [{ at: 90, icon: "trophy", text: "أسطوري" }, { at: 70, icon: "medal", text: "جامد" }, { at: 0, icon: "dumbbell", text: "كويس، والتكرار هيثبّتها" }] as const;

export function DrillEnd({ result: r, onAgain, onDone }: Props) {
  const t = TITLE.find(x => r.accuracy >= x.at) ?? TITLE[2];
  return (
    <section data-src={__FILE__} className={css.end}>
      <span className={css.badge}><Icon name={t.icon} /></span>
      <h2 className={css.endTitle}>{t.text}</h2>
      <dl className={css.stats}>
        <div><dd><bdi>{r.accuracy}%</bdi></dd><dt>من أول مرة</dt></div>
        <div><dd>{r.bestCombo}</dd><dt>أطول سلسلة صح</dt></div>
        <div><dd><bdi>+{r.points}</bdi></dd><dt>نقطة</dt></div>
      </dl>
      {r.stars !== null && <Stars count={r.stars} />}
      <p className={css.hint}>{r.accuracy < 90 ? "الجولة الجاية هتبدأ بالأسئلة اللي غلطت فيها." : "جرّب «خلطة» عشان تخلط القواعد مع بعض."}</p>
      <div className={css.row}>
        {onAgain && <Button block icon="rotate-ccw" onClick={onAgain}>جولة كمان</Button>}
        <Button variant="primary" block icon="chevron-left" onClick={onDone}>تمام</Button>
      </div>
    </section>
  );
}
