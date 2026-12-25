// قراءة: every article, grouped by its topic, the chosen topics first.
import type { ArticleCard, Track } from "@schema/catalog";
import { isLocked } from "@services/content/plan";
import { HREF } from "@services/path/links";
import type { PathInput } from "@services/path/path";
import { topicGroups } from "@services/path/scope";
import { AdultBadge, Badge, ProBadge } from "@ui/Badge/Badge";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { Section } from "@ui/Page/Page";
import { RowLink } from "@ui/RowLink/RowLink";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import { countedNoun } from "@ui/text/count";
import css from "./ArticleHub.module.css";

function Row({ a, track, path }: { a: ArticleCard; track: Track; path: PathInput }) {
  return (
    <RowLink href={HREF.article(a.id)} start={<TrackIcon track={track} />} title={<Mixed text={a.title} />}
      hint={<span className={css.meta}><Badge>{a.lvl}</Badge><span>{countedNoun(a.minutes, "دقيقة", "دقايق")}</span>{a.tier === "pro" && <ProBadge locked={isLocked(a, path.plan)} />}{track.explicit && <AdultBadge />}</span>}
      end={path.state.read?.[a.id] ? <span className={css.done}><Icon name="circle-check" label="قريتها" /></span> : undefined} />
  );
}

export function ArticleHub({ path }: { path: PathInput }) {
  const { mine, others } = topicGroups(path), of = (t: Track) => path.catalog.articles.filter(a => a.track === t.id);
  const groups = [...mine, ...others].map(track => ({ track, articles: of(track) })).filter(g => g.articles.length > 0);
  if (!groups.length) return <p className={css.empty}>مفيش مقالات دلوقتي. لو النت فاصل، هتظهر أول ما يرجع.</p>;
  return (
    <div data-src={__FILE__} className={css.groups}>
      {groups.map(({ track, articles }) => (
        <Section key={track.id} title={track.name}>
          <div className={css.list}>{articles.map(a => <Row key={a.id} a={a} track={track} path={path} />)}</div>
        </Section>
      ))}
    </div>
  );
}
