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
    <header data-src={__FILE__} class={css.bar}>
      <div class={css.in}>
        <a class={css.brand} href={HREF.home}><img src="/icons/fv-192.png" alt="" width="30" height="30" /><span lang="en" dir="ltr">FluentVibes</span></a>
        <span class={css.stat} title="أيام ورا بعض"><Icon name="flame" label="أيام ورا بعض" /><bdi>{streakNow(s, progress.today())}</bdi></span>
        <span class={css.stat} title="نقطك"><Icon name="star" label="نقطك" /><bdi>{s.xp}</bdi></span>
        <a class={css.me} href={HREF.profile} aria-label="البروفايل"><Avatar photo={user?.photo} name={user ? user.name || user.email : undefined} /></a>
      </div>
    </header>
  );
}
