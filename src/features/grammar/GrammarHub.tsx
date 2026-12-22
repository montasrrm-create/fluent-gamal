// مكتبة القواعد: every unit by level with its stars, and one main action (a mix of what was played, or the next rule).
import { useState } from "react";
import type { GrammarCard, Track } from "@schema/catalog";
import { LEVELS } from "@schema/level";
import { isLocked, type Plan } from "@services/content/plan";
import { HREF } from "@services/path/links";
import { unitStarted, unitStars } from "@services/progress/gram";
import type { State } from "@services/progress/state";
import { ProBadge } from "@ui/Badge/Badge";
import { Button } from "@ui/Button/Button";
import { LinkButton } from "@ui/Button/LinkButton";
import { Mixed } from "@ui/Mixed/Mixed";
import { Section } from "@ui/Page/Page";
import { RowLink } from "@ui/RowLink/RowLink";
import { Stars } from "@ui/Stars/Stars";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import { countedNoun } from "@ui/text/count";
import css from "./GrammarHub.module.css";

/** `units`: the chosen topics'; `rest`: the others, shown only when asked for */
interface Props { units: GrammarCard[]; rest: GrammarCard[]; tracks: Track[]; state: State; plan: Plan; onMix: (units: GrammarCard[]) => void }

const MIX_FROM = 2, MAX_STARS = 3;

function MainAction({ units, state, plan, onMix }: Props) {
  const open = LEVELS.flatMap(lv => units.filter(u => u.lvl === lv && !isLocked(u, plan))), started = open.filter(u => unitStarted(state, u.id));
  if (started.length >= MIX_FROM) return <Button variant="primary" size="lg" block icon="shuffle" onClick={() => onMix(started)}>خلطة من الـ {countedNoun(started.length, "قاعدة", "قواعد")} اللي لعبتها</Button>;
  const next = open.find(u => !unitStarted(state, u.id));
  return next ? <LinkButton href={HREF.unit(next.id)} variant="primary" size="lg" block icon="chevron-left">{started.length ? "القاعدة الجاية" : "ابدأ بأول قاعدة"}: <Mixed text={next.title} /></LinkButton> : null;
}

function Units({ units, p }: { units: GrammarCard[]; p: Props }) {
  return LEVELS.map(lv => {
    const here = units.filter(u => u.lvl === lv);
    return here.length > 0 && (
      <Section key={lv} title={`مستوى ${lv}`}>
        <div className={css.units}>
          {here.map(u => (
            <RowLink key={u.id} href={HREF.unit(u.id)} start={<TrackIcon track={p.tracks.find(t => t.id === u.track)} />}
              title={<Mixed text={u.title} />} hint={u.titleEn ? <bdi lang="en">{u.titleEn}</bdi> : undefined}
              end={u.tier === "pro" && isLocked(u, p.plan) ? <ProBadge locked /> : <Stars count={unitStars(p.state, u.id, u.items ?? 0)} />} />
          ))}
        </div>
      </Section>
    );
  });
}

export function GrammarHub(p: Props) {
  const [all, setAll] = useState(false);
  const stars = p.units.reduce((n, u) => n + unitStars(p.state, u.id, u.items ?? 0), 0);
  return (
    <div data-src={__FILE__} className={css.hub}>
      {p.units.length > 0 ? <p className={css.total}><Stars count={1} of={1} /> <bdi>{stars}</bdi> نجمة من <bdi>{p.units.length * MAX_STARS}</bdi></p>
        : <p className={css.total}>مواضيعك لسه مفيهاش قواعد.</p>}
      <MainAction {...p} />
      <Units units={p.units} p={p} />
      {p.rest.length > 0 && !all && <Button variant="ghost" block icon="chevron-down" onClick={() => setAll(true)}>باقي القواعد</Button>}
      {all && <Units units={p.rest} p={p} />}
    </div>
  );
}
