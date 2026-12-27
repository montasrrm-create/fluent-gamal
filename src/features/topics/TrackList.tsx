// Every track, closed until the learner opens one (one at a time), with its lessons, its «قواعد», its «قراءة» and its «تطبيق عملي».
import { Fragment, useState, type ReactNode } from "react";
import type { ArticleCard, GrammarCard, LabCard, LessonCard, Track } from "@schema/catalog";
import { isLocked } from "@services/content/plan";
import { HREF } from "@services/path/links";
import type { PathInput } from "@services/path/path";
import { topicGroups } from "@services/path/scope";
import { unitStarted } from "@services/progress/gram";
import { trackItems } from "@services/progress/trackItems";
import { AdultBadge, Badge, ProBadge } from "@ui/Badge/Badge";
import { Icon, type IconName } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { Section } from "@ui/Page/Page";
import { countedNoun } from "@ui/text/count";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import { trackCounts } from "./counts";
import css from "./TrackList.module.css";

/** what one row says beside its level: how long it takes, or how many sentences a rule has (unknown for an uploaded one) */
const sizeOf = (c: LessonCard | GrammarCard | ArticleCard | LabCard): string =>
  ("minutes" in c ? countedNoun(c.minutes, "دقيقة", "دقايق") : c.items ? countedNoun(c.items, "جملة", "جمل") : "");

function ItemRow({ item: l, href, done, path }: { item: LessonCard | GrammarCard | ArticleCard | LabCard; href: string; done: string | false; path: PathInput }) {
  return (
    <li>
      <a className={css.lesson} href={href}>
        <span className={css.row}>
          <span><Mixed text={l.title} /></span>
          <span className={css.name}><Badge>{l.lvl}</Badge><span className={css.hint}>{sizeOf(l)}</span>{l.tier === "pro" && <ProBadge locked={isLocked(l, path.plan)} />}</span>
        </span>
        {done && <span className={css.done}><Icon name="circle-check" label={done} /></span>}
      </a>
    </li>
  );
}

/** «6 دروس · 7 قواعد»: the line breaks between phrases, never inside one */
function Phrases({ list }: { list: string[] }) {
  return <span>{list.map((p, i) => <Fragment key={p}>{i > 0 && " · "}<span className={css.whole}>{p}</span></Fragment>)}</span>;
}

function Part({ title, icon, children }: { title: string; icon: IconName; children: ReactNode[] }) {
  if (!children.length) return null;
  return <><h3 className={css.part}><Icon name={icon} /><span>{title}</span></h3><ul className={css.lessons}>{children}</ul></>;
}
function Contents({ track, lessons, path }: { track: Track; lessons: LessonCard[]; path: PathInput }) {
  const { catalog, state } = path, articles = catalog.articles.filter(a => a.track === track.id), labs = catalog.labs.filter(l => l.track === track.id);
  const units = catalog.grammar.filter(u => u.track === track.id);
  return (
    <div id={`tr-${track.id}`} className={css.body}>
      {track.desc && <p className={css.hint}><Mixed text={track.desc} /></p>}
      <ol className={css.lessons}>{lessons.map(l => <ItemRow key={l.id} item={l} href={HREF.lesson(l.id)} done={path.state.done[l.id] ? "خلّصته" : false} path={path} />)}</ol>
      <Part title="قواعد" icon="dumbbell">{units.map(u => <ItemRow key={u.id} item={u} href={HREF.unit(u.id)} done={unitStarted(state, u.id) ? "لعبتها" : false} path={path} />)}</Part>
      <Part title="قراءة" icon="book-open">{articles.map(a => <ItemRow key={a.id} item={a} href={HREF.article(a.id)} done={state.read?.[a.id] ? "قريتها" : false} path={path} />)}</Part>
      <Part title="تطبيق عملي" icon="clipboard-check">{labs.map(l => <ItemRow key={l.id} item={l} href={HREF.lab(l.id)} done={state.lab?.[l.id]?.done ? "خلّصته" : false} path={path} />)}</Part>
    </div>
  );
}

function TrackRow({ track: t, path, open, onToggle }: { track: Track; path: PathInput; open: boolean; onToggle: () => void }) {
  const lessons = path.catalog.lessons.filter(l => l.track === t.id);
  const counts = trackCounts(trackItems(path.state, path.catalog, t.id), path.plan);
  return (
    <div className={css.track}>
      <button type="button" className={css.head} aria-expanded={open} aria-controls={`tr-${t.id}`} onClick={onToggle}>
        <TrackIcon track={t} />
        <span className={css.grow}>
          <span className={css.name}><b><Mixed text={t.name} /></b>{t.explicit && <AdultBadge />}</span>
          <span className={css.hint}>
            {counts.open.length > 0 && <Phrases list={counts.open} />}
            {counts.locked.length > 0 && <span className={css.pro}><ProBadge locked /><Phrases list={counts.locked} /></span>}
            {!counts.open.length && !counts.locked.length && <span>المحتوى جاي قريب</span>}
          </span>
          <ProgressBar value={counts.ratio} label={`تقدّمك في ${t.name}`} />
        </span>
        <span className={open ? css.up : ""}><Icon name="chevron-down" /></span>
      </button>
      {open && <Contents track={t} lessons={lessons} path={path} />}
    </div>
  );
}

/** «من اهتماماتك» is a heading, not a badge on every row; with none or all of them chosen there is one list */
function groupsOf(path: PathInput): { title: string; tracks: Track[] }[] {
  const { mine, others } = topicGroups(path);
  if (!mine.length || !others.length) return [{ title: "المسارات", tracks: path.catalog.tracks }];
  return [{ title: "من اهتماماتك", tracks: mine }, { title: "مواضيع تانية", tracks: others }];
}

export function TrackList({ path }: { path: PathInput }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div data-src={__FILE__} className={css.groups}>
      {groupsOf(path).map(g => (
        <Section key={g.title} title={g.title}>
          <div className={css.list}>
            {g.tracks.map(t => <TrackRow key={t.id} track={t} path={path} open={open === t.id} onToggle={() => setOpen(open === t.id ? null : t.id)} />)}
          </div>
        </Section>
      ))}
    </div>
  );
}
