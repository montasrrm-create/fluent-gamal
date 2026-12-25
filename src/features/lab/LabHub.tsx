// تطبيق عملي: every lab, grouped by its topic, with how far the learner got; and how each skill is going over all of them.
import type { LabCard, Track } from "@schema/catalog";
import { isLocked } from "@services/content/plan";
import { HREF } from "@services/path/links";
import type { PathInput } from "@services/path/path";
import { topicGroups } from "@services/path/scope";
import { skillsOf } from "@services/progress/lab";
import type { LabEntry } from "@services/progress/state";
import { AdultBadge, Badge, ProBadge } from "@ui/Badge/Badge";
import { Card } from "@ui/Card/Card";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { Section } from "@ui/Page/Page";
import { RowLink } from "@ui/RowLink/RowLink";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import { countedNoun } from "@ui/text/count";
import { SkillBars } from "./SkillBars";
import css from "./Lab.module.css";

const started = (e: LabEntry | undefined): boolean => Object.keys(e?.a ?? {}).length > 0;

function Row({ lab, track, path }: { lab: LabCard; track: Track; path: PathInput }) {
  const e = path.state.lab?.[lab.id];
  return (
    <RowLink href={HREF.lab(lab.id)} start={<TrackIcon track={track} />} title={<Mixed text={lab.title} />}
      hint={<span className={css.meta}><Badge>{lab.lvl}</Badge><span>{countedNoun(lab.minutes, "دقيقة", "دقايق")}</span>{lab.tier === "pro" && <ProBadge locked={isLocked(lab, path.plan)} />}{track.explicit && <AdultBadge />}
        {e?.done ? <span><Mixed text={`أحسن درجة ${e.best ?? 0}%`} /></span> : started(e) && <span className={css.gold}><Mixed text={`كمّل من الخطوة ${(e?.step ?? 0) + 1}`} /></span>}</span>}
      end={e?.done ? <span className={css.done}><Icon name="circle-check" label="خلّصته" /></span> : undefined} />
  );
}

export function LabHub({ path }: { path: PathInput }) {
  const { mine, others } = topicGroups(path), skills = skillsOf(Object.values(path.state.lab ?? {}).flatMap(e => Object.values(e.a)));
  const groups = [...mine, ...others].map(track => ({ track, labs: path.catalog.labs.filter(l => l.track === track.id) })).filter(g => g.labs.length > 0);
  if (!groups.length) return <p className={css.soft}>مفيش تطبيقات عملية دلوقتي. لو النت فاصل، هتظهر أول ما يرجع.</p>;
  return (
    <div data-src={__FILE__} className={css.groups}>
      {groups.map(({ track, labs }) => (
        <Section key={track.id} title={track.name}>
          <div className={css.list}>{labs.map(l => <Row key={l.id} lab={l} track={track} path={path} />)}</div>
        </Section>
      ))}
      {skills.length > 0 && <Section title="مهاراتك"><Card><SkillBars skills={skills} /></Card></Section>}
    </div>
  );
}
