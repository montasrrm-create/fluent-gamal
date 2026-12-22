// Who is learning: picture, name, whether progress is saved, level, points, days in a row, rank.
import type { ReactNode } from "react";
import type { AuthUser } from "@services/contracts";
import { rankOf, streakNow } from "@services/progress/levels";
import { profileOf } from "@services/progress/profile";
import type { State } from "@services/progress/state";
import { Avatar } from "@ui/Avatar/Avatar";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { RankBar } from "@ui/RankBar/RankBar";
import { daysWord } from "@ui/text/days";
import css from "./IdentityCard.module.css";

export interface SavedLine { failed: boolean; text: string }

const Stat = ({ value, children }: { value: ReactNode; children: string }) => <div><dd><bdi>{value}</bdi></dd><dt>{children}</dt></div>;

function Who({ user, sync }: { user: AuthUser | null; sync: SavedLine }) {
  const name = user ? user.name || user.email : undefined;
  return (
    <div className={css.who}>
      <Avatar big photo={user?.photo} name={name} />
      <div className={css.names}>
        <b>{user ? <bdi>{name}</bdi> : "ضيف"}</b>
        <span className={css.hint}>{user ? <bdi>{user.email}</bdi> : "تقدّمك على الجهاز ده بس"}</span>
        {user && <span className={sync.failed ? css.bad : css.hint}><Icon name={sync.failed ? "triangle-alert" : "cloud"} /> {sync.text}</span>}
      </div>
    </div>
  );
}

export function IdentityCard({ user, state: s, today, sync }: { user: AuthUser | null; state: State; today: string; sync: SavedLine }) {
  const rank = rankOf(s.xp), days = streakNow(s, today);
  return (
    <Card>
      <div data-src={__FILE__} className={css.box}>
        <Who user={user} sync={sync} />
        <dl className={css.stats}>
          <Stat value={profileOf(s).level ?? "—"}>مستواك</Stat>
          <Stat value={s.xp}>نقطة</Stat>
          <Stat value={days}>{`${daysWord(days)} ورا بعض`}</Stat>
        </dl>
        <div><p className={css.rank}>رتبتك: <b><Mixed text={rank.name} /></b></p><RankBar xp={s.xp} from={rank.from} next={rank.next?.at ?? null} /></div>
      </div>
    </Card>
  );
}
