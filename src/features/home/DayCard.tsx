// «يومك»: today's goal, the days in a row, and the rank.
import type { ComponentChildren } from "preact";
import { pointsToday, rankOf, streakNow } from "@services/progress/levels";
import type { State } from "@services/progress/state";
import { Card } from "@ui/Card/Card";
import { Icon, type IconName } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { RankBar } from "@ui/RankBar/RankBar";
import { Ring } from "@ui/Ring/Ring";
import { daysWord } from "@ui/text/days";
import css from "./DayCard.module.css";

function Row({ icon, title, children }: { icon: IconName; title: string; children: ComponentChildren }) {
  return (
    <div class={css.row}>
      <span class={css.icon}><Icon name={icon} /></span>
      <div class={css.grow}><b><Mixed text={title} /></b>{children}</div>
    </div>
  );
}

export function DayCard({ state: s, today, goalHref }: { state: State; today: string; goalHref: string }) {
  const points = pointsToday(s, today), days = streakNow(s, today), rank = rankOf(s.xp);
  return (
    <Card>
      <div data-src={__FILE__} class={css.box}>
        <div class={css.row}>
          <Ring value={points / s.goal} label={`هدف النهارده: ${points} من ${s.goal} نقطة`}>{points}</Ring>
          <div class={css.grow}>
            <b>{points >= s.goal ? "خلّصت هدف النهارده" : "هدف النهارده"}</b>
            <span class={css.hint}><bdi>{points}</bdi> من <bdi>{s.goal}</bdi> نقطة</span>
          </div>
          <a class={css.change} href={goalHref} aria-label="غيّر هدف النهارده">غيّر</a>
        </div>
        <Row icon="flame" title={days ? `${days} ${daysWord(days)} ورا بعض` : "ابدأ الـ streak النهارده"}>
          <span class={css.hint}>{!days ? "تمرين واحد كل يوم يكفي" : points > 0 ? "النهارده اتحسب" : "ذاكر النهارده عشان ماتقطعهاش"}</span>
        </Row>
        <Row icon="star" title={`رتبتك: ${rank.name}`}><RankBar xp={s.xp} from={rank.from} next={rank.next?.at ?? null} /></Row>
      </div>
    </Card>
  );
}
