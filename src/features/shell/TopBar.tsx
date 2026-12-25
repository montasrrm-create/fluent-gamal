// The bar at the top of browsing pages: brand, streak, points, account.
import type { Auth } from "@services/contracts";
import { streakNow } from "@services/progress/levels";
import type { Progress } from "@services/progress/progress";
import { HREF } from "@services/path/links";
import { Avatar } from "@ui/Avatar/Avatar";
import { Icon } from "@ui/Icon/Icon";
import { useStore } from "@ui/hooks/useStore";
import css from "./TopBar.module.css";

export function TopBar({ progress, auth }: { progress: Progress; auth: Auth }) {
  const s = useStore(progress, p => p.get()), a = useStore(auth, x => x.state());
  const user = a.status === "signed-in" ? a.user : a.status === "loading" ? a.remembered : null;
  return (
    <header data-src={__FILE__} className={css.bar} data-bar>
      <div className={css.in}>
        <a className={css.brand} href={HREF.home}><img src="/icons/fv-192.png" alt="" width="30" height="30" /><span lang="en" dir="ltr">FluentVibes</span></a>
        <span className={css.stat} title="أيام ورا بعض"><Icon name="flame" label="أيام ورا بعض" /><bdi>{streakNow(s, progress.today())}</bdi></span>
        <span className={css.stat} title="نقطك"><Icon name="star" label="نقطك" /><bdi>{s.xp}</bdi></span>
        <a className={css.me} href={HREF.profile} aria-label="البروفايل"><Avatar photo={user?.photo} name={user ? user.name || user.email : undefined} /></a>
      </div>
    </header>
  );
}
