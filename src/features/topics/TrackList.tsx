// Every track, closed until the learner opens one (one at a time), with its lessons.
import { useState } from "preact/hooks";
import type { LessonCard, Track } from "@schema/catalog";
import { isLocked } from "@services/content/plan";
import { HREF } from "@services/path/links";
import { interestsOf, type PathInput } from "@services/path/path";
import { AdultBadge, Badge, ProBadge } from "@ui/Badge/Badge";
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { ProgressBar } from "@ui/ProgressBar/ProgressBar";
import { TrackIcon } from "@ui/TrackIcon/TrackIcon";
import css from "./TrackList.module.css";

function LessonRow({ l, path }: { l: LessonCard; path: PathInput }) {
  return (
    <li>
      <a class={css.lesson} href={HREF.lesson(l.id)}>
        <span class={css.name}><Mixed text={l.title} /><Badge>{l.lvl}</Badge>{l.tier === "pro" && <ProBadge locked={isLocked(l, path.plan)} />}</span>
        {path.state.done[l.id] ? <span class={css.done}><Icon name="circle-check" label="خلّصته" /></span> : <span class={css.hint}><bdi>{l.minutes}</bdi> د</span>}
      </a>
    </li>
  );
}

function TrackRow({ track: t, path, open, onToggle }: { track: Track; path: PathInput; open: boolean; onToggle: () => void }) {
  const all = path.catalog.lessons.filter(l => l.track === t.id), mine = all.filter(l => !isLocked(l, path.plan));
  const done = mine.filter(l => path.state.done[l.id]).length, onlyPro = all.length > 0 && !mine.length;
  return (
    <div class={css.track}>
      <button type="button" class={css.head} aria-expanded={open} aria-controls={`tr-${t.id}`} onClick={onToggle}>
        <TrackIcon track={t} />
        <span class={css.grow}>
          <span class={css.name}><b><Mixed text={t.name} /></b>{t.explicit && <AdultBadge />}{interestsOf(path).includes(t.id) && <Badge>من اهتماماتك</Badge>}</span>
          <span class={css.hint}>{onlyPro ? <><bdi>{all.length}</bdi> دروس Pro</> : <><bdi>{done}</bdi> من <bdi>{mine.length}</bdi> دروس</>}</span>
          <ProgressBar value={mine.length ? done / mine.length : 0} label={`تقدّمك في ${t.name}`} />
        </span>
        <span class={open ? css.up : ""}><Icon name="chevron-down" /></span>
      </button>
      {open && (
        <div id={`tr-${t.id}`} class={css.body}>
          {t.desc && <p class={css.hint}><Mixed text={t.desc} /></p>}
          <ol class={css.lessons}>{all.map(l => <LessonRow key={l.id} l={l} path={path} />)}</ol>
        </div>
      )}
    </div>
  );
}

export function TrackList({ path }: { path: PathInput }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div data-src={__FILE__} class={css.list}>
      {path.catalog.tracks.map(t => <TrackRow key={t.id} track={t} path={path} open={open === t.id} onToggle={() => setOpen(open === t.id ? null : t.id)} />)}
    </div>
  );
}
