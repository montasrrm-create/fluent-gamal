// الرئيسية: one thing to do next, today's card beside it, and practice by type under it.
import { PracticeTiles } from "@features/practice/PracticeTiles";
import { countItems } from "@features/practice/rank";
import { DayCard } from "@features/home/DayCard";
import { NextCard } from "@features/home/NextCard";
import { Shell } from "@features/shell/Shell";
import { readCounts } from "@services/content/counts";
import { HREF } from "@services/path/links";
import { countedNoun } from "@ui/text/count";
import { levelProgress, lockedCount, pathNext, type PathInput } from "@services/path/path";
import { rankOf } from "@services/progress/levels";
import { profileOf } from "@services/progress/profile";
import { Icon } from "@ui/Icon/Icon";
import { Page, Section } from "@ui/Page/Page";
import { RowLink } from "@ui/RowLink/RowLink";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { useStore } from "@ui/hooks/useStore";
import { useApp } from "../_shared/app";
import { Nudges } from "../_shared/Nudges";
import { useCelebrateOnOpen, usePath } from "../_shared/usePath";
import css from "./HomePage.module.css";

function useFirstName(): string {
  const st = useStore(useApp().auth, a => a.state());
  const user = st.status === "signed-in" ? st.user : st.status === "loading" ? st.remembered : null;
  return user?.name.trim().split(/\s+/)[0] ?? "";
}

function ProTeaser({ count }: { count: number }) {
  return (
    <RowLink href={HREF.pro} start={<Icon name="sparkles" />} title={<>فيه {countedNoun(count, "درس وتمرين", "دروس وتمارين")} جديد في <bdi>Pro</bdi></>}
      hint="محتوى زيادة بيتضاف كل شوية. الخطة المجانية كفاية تكمّل بيها عادي." />
  );
}

function Home({ path }: { path: PathInput }) {
  const app = useApp(), { state, catalog } = path, name = useFirstName();
  const step = pathNext(path), level = levelProgress(path), locked = lockedCount(path);
  const started = Object.keys(state.done).length + Object.keys(state.gram ?? {}).length > 0;
  useCelebrateOnOpen(true);
  return (
    <Page wide title={name ? `أهلًا يا ${name}` : "أهلًا بيك"} intro={`مستواك ${level.level} · رتبة ${rankOf(state.xp).name}`}>
      <div data-src={__FILE__} className={css.grid}>
        <div className={css.main}>
          <NextCard step={step} track={catalog.tracks.find(t => t.id === step?.track)} level={level} started={started} />
          <Nudges first="reminder" />
          {locked > 0 && <ProTeaser count={locked} />}
          <Section title="اتمرّن على نوع واحد"><PracticeTiles counts={countItems(path, readCounts(app.store))} units={catalog.grammar.length} /></Section>
        </div>
        <aside className={css.side} aria-label="يومك"><DayCard state={state} today={app.progress.today()} goalHref={`${HREF.profile}#goal`} /></aside>
      </div>
    </Page>
  );
}

export function HomePage() {
  const app = useApp(), path = usePath();
  if (path && !profileOf(path.state).onboarded) { location.replace(HREF.start); return null; }   // first visit
  return <Shell progress={app.progress} auth={app.auth} tab="home">{path ? <Home path={path} /> : <Page wide><Skeleton /></Page>}</Shell>;
}
