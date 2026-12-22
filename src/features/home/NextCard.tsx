// The one thing to do now: the next step of the personal path, resuming exactly where the learner stopped.
import type { Track } from "@schema/catalog";
import { HREF, stepHref } from "@services/path/links";
import type { PathStep } from "@services/path/path";
import { Badge } from "@ui/Badge/Badge";
import { LinkButton } from "@ui/Button/LinkButton";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import { countedNoun } from "@ui/text/count";
import css from "./NextCard.module.css";

interface Props {
  step: PathStep | null;
  track: Track | undefined;
  level: { level: string; total: number; done: number };
  /** practised anything before */
  started: boolean;
}

const hintOf = (s: PathStep): string =>
  s.resume ? "هتكمّل من نفس المكان اللي وقفت فيه" : s.kind === "lesson" ? `${countedNoun(s.minutes, "دقيقة", "دقايق")}: قصة، وكلمات، وتمارين` : "شرح القاعدة، وبعدين أسئلة سريعة";

/** everything open in the chosen topics is finished: offer more, never bring another topic unasked */
function AllDone() {
  return (
    <Card>
      <div data-src={__FILE__} className={css.box}>
        <span className={css.badge}><Icon name="trophy" /></span>
        <h2 className={css.title}>خلّصت كل دروس مواضيعك</h2>
        <p className={css.hint}>ضيف موضوع تاني يعجبك، أو راجع اللي فات. والجديد هينزل هنا.</p>
        <LinkButton href={HREF.interests} variant="primary" size="lg" block icon="sparkles">ضيف مواضيع</LinkButton>
        <LinkButton href={HREF.topics} block icon="map">كل المواضيع</LinkButton>
      </div>
    </Card>
  );
}

export function NextCard({ step, track, level, started }: Props) {
  if (!step) return <AllDone />;
  const lesson = step.kind === "lesson";
  return (
    <Card>
      <div data-src={__FILE__} className={css.box}>
        <p className={css.line}>
          {lesson ? <TrackIcon track={track} /> : <Icon name="dumbbell" />}
          <span>{lesson ? "درس" : "تمرين قواعد"} · {lesson && track ? <Mixed text={track.name} /> : countedNoun(step.minutes, "دقيقة", "دقايق")}</span>
          <Badge>{step.level}</Badge>
        </p>
        <h2 className={css.title}><Mixed text={step.title} /></h2>
        <p className={css.hint}>{hintOf(step)}</p>
        <LinkButton href={stepHref(step)} variant="primary" size="lg" block icon="chevron-left">{step.resume || started ? "كمّل" : "ابدأ"}</LinkButton>
        {level.total > 0 && (
          <div className={css.level}>
            <span className={css.hint}>مستوى <bdi>{level.level}</bdi>: <bdi>{level.done}</bdi> من <bdi>{level.total}</bdi></span>
            <ProgressBar value={level.done / level.total} label={`تقدّمك في مستوى ${level.level}`} />
          </div>
        )}
      </div>
    </Card>
  );
}
