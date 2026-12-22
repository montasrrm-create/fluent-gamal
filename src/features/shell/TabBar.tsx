// الرئيسية / المراجعة / البروفايل: at the bottom on phones, a side rail on wide screens. Review shows how much is waiting.
import { openMistakes } from "@services/progress/mistakes";
import type { Progress } from "@services/progress/progress";
import { dueWords } from "@services/progress/srs";
import { HREF } from "@services/path/links";
import { Icon, type IconName } from "@ui/Icon/Icon";
import { useStore } from "@ui/hooks/useStore";
import css from "./TabBar.module.css";

export type Tab = "home" | "review" | "profile";
const TABS: { id: Tab; text: string; icon: IconName; href: string }[] = [
  { id: "home", text: "الرئيسية", icon: "house", href: HREF.home },
  { id: "review", text: "المراجعة", icon: "layers", href: HREF.review },
  { id: "profile", text: "البروفايل", icon: "user", href: HREF.profile },
];

export function TabBar({ progress, tab }: { progress: Progress; tab: Tab }) {
  const waiting = useStore(progress, p => dueWords(p.get(), p.today()).length + openMistakes(p.get()).length);
  return (
    <nav data-src={__FILE__} className={css.bar} aria-label="الصفحات">
      {TABS.map(t => (
        <a key={t.id} className={`${css.tab} ${t.id === tab ? css.on : ""}`} href={t.href} aria-current={t.id === tab ? "page" : undefined}>
          <span className={css.icon}><Icon name={t.icon} />{t.id === "review" && waiting > 0 && <bdi className={css.count}>{waiting > 99 ? "99+" : waiting}</bdi>}</span>
          <span>{t.text}</span>
        </a>
      ))}
    </nav>
  );
}
