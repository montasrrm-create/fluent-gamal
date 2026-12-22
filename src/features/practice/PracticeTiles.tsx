// The home page's «اتمرّن على نوع واحد»: a tile per type that has items, plus grammar.
import { practiceKinds } from "@exercises/_player/practice";
import { HREF } from "@services/path/links";
import { Icon, isIconName, type IconName } from "@ui/Icon/Icon";
import { countedNoun } from "@ui/text/count";
import css from "./PracticeTiles.module.css";

interface Tile { href: string; icon: IconName; name: string; blurb: string; count: string }

export function PracticeTiles({ counts, units }: { counts: Record<string, number>; units: number }) {
  const types = practiceKinds().filter(k => counts[k.type]).map((k): Tile => ({
    href: HREF.type(k.type), icon: isIconName(k.icon) ? k.icon : "puzzle", name: k.name, blurb: k.blurb,
    count: countedNoun(counts[k.type] ?? 0, k.practice?.one ?? "", k.practice?.many ?? ""),
  }));
  const grammar: Tile = { href: HREF.grammar, icon: "dumbbell", name: "القواعد", blurb: "شرح القاعدة، وبعدين أسئلة سريعة", count: countedNoun(units, "قاعدة", "قواعد") };
  return (
    <div data-src={__FILE__} className={css.grid}>
      {[...types, grammar].map(t => (
        <a key={t.href} className={css.tile} href={t.href}>
          <span className={css.icon}><Icon name={t.icon} /></span>
          <b>{t.name}</b>
          <span className={css.blurb}>{t.blurb}</span>
          <span className={css.count}>{t.count}</span>
        </a>
      ))}
    </div>
  );
}
