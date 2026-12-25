// الرئيسية / المراجعة / البروفايل: at the bottom on phones, a side rail on wide screens. Review shows how much is waiting.
import { HREF } from "@services/path/links";
import { Icon, type IconName } from "@ui/Icon/Icon";
import css from "./TabBar.module.css";

export type Tab = "home" | "review" | "profile";
const TABS: { id: Tab; text: string; icon: IconName; href: string }[] = [
  { id: "home", text: "الرئيسية", icon: "house", href: HREF.home },
  { id: "review", text: "المراجعة", icon: "layers", href: HREF.review },
  { id: "profile", text: "البروفايل", icon: "user", href: HREF.profile },
];

export function TabBar({ tab, waiting }: { tab: Tab; waiting: number }) {
  return (
    <nav data-src={__FILE__} className={css.bar} data-bar aria-label="الصفحات">
      {TABS.map(t => (
        <a key={t.id} className={`${css.tab} ${t.id === tab ? css.on : ""}`} href={t.href} aria-current={t.id === tab ? "page" : undefined}>
          <span className={css.icon}><Icon name={t.icon} />{t.id === "review" && waiting > 0 && <bdi className={css.count} data-overlap>{waiting > 99 ? "99+" : waiting}</bdi>}</span>
          <span>{t.text}</span>
        </a>
      ))}
    </nav>
  );
}
