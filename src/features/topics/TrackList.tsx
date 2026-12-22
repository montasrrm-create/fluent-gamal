// Every track, closed until the learner opens one (one at a time), with its lessons.
import { useState } from "react";
import type { LessonCard, Track } from "@schema/catalog";
import { isLocked } from "@services/content/plan";
import { HREF } from "@services/path/links";
import type { PathInput } from "@services/path/path";
import { profileOf } from "@services/progress/profile";
import { AdultBadge, Badge, ProBadge } from "@ui/Badge/Badge";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { Section } from "@ui/Page/Page";
import { countedNoun } from "@ui/text/count";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import css from "./TrackList.module.css";

function LessonRow({ l, path }: { l: LessonCard; path: PathInput }) {
  return (
    <li>
      <a className={css.lesson} href={HREF.lesson(l.id)}>
        <span className={css.row}>
          <span><Mixed text={l.title} /></span>
          <span className={css.name}><Badge>{l.lvl}</Badge><span className={css.hint}>{countedNoun(l.minutes, "دقيقة", "دقايق")}</span>{l.tier === "pro" && <ProBadge locked={isLocked(l, path.plan)} />}</span>
        </span>
        {path.state.done[l.id] && <span className={css.done}><Icon name="circle-check" label="خلّصته" /></span>}
      </a>
    </li>
  );
}

function TrackRow({ track: t, path, open, onToggle }: { track: Track; path: PathInput; open: boolean; onToggle: () => void }) {
  const all = path.catalog.lessons.filter(l => l.track === t.id), mine = all.filter(l => !isLocked(l, path.plan));
  const done = mine.filter(l => path.state.done[l.id]).length, onlyPro = all.length > 0 && !mine.length;
  return (
    <div className={css.track}>
      <button type="button" className={css.head} aria-expanded={open} aria-controls={`tr-${t.id}`} onClick={onToggle}>
        <TrackIcon track={t} />
        <span className={css.grow}>
          <span className={css.name}><b><Mixed text={t.name} /></b>{t.explicit && <AdultBadge />}</span>
          <span className={css.hint}>{onlyPro ? <><ProBadge locked /><span>{countedNoun(all.length, "درس", "دروس")}</span></> : <span>{done} من {countedNoun(mine.length, "درس", "دروس")}</span>}</span>
          <ProgressBar value={mine.length ? done / mine.length : 0} label={`تقدّمك في ${t.name}`} />
        </span>
        <span className={open ? css.up : ""}><Icon name="chevron-down" /></span>
      </button>
      {open && (
        <div id={`tr-${t.id}`} className={css.body}>
          {t.desc && <p className={css.hint}><Mixed text={t.desc} /></p>}
          <ol className={css.lessons}>{all.map(l => <LessonRow key={l.id} l={l} path={path} />)}</ol>
        </div>
      )}
    </div>
  );
}

/** «من اهتماماتك» is a heading, not a badge on every row; with no interests (or all of them) there is one list */
function groupsOf(path: PathInput): { title: string; tracks: Track[] }[] {
  // only what the learner picked: interestsOf() falls back to every track, which would make the heading meaningless
  const all = path.catalog.tracks, liked = profileOf(path.state).interests, mine = all.filter(t => liked.includes(t.id));
  if (!mine.length || mine.length === all.length) return [{ title: "المسارات", tracks: all }];
  return [{ title: "من اهتماماتك", tracks: mine }, { title: "مسارات تانية", tracks: all.filter(t => !liked.includes(t.id)) }];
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
