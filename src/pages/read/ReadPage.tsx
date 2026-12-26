// read.html: every article; ?id=<article>: one of them.
import { useEffect, useState } from "react";
import { loadArticle, trackOf, type Article } from "@exercises/_article/article";
import { AdultGate } from "@features/lesson/AdultGate";
import { ArticleHub } from "@features/reading/ArticleHub";
import { ArticleReader, type ArticleEnd } from "@features/reading/ArticleReader";
import { isLocked } from "@services/content/plan";
import { HREF } from "@services/path/links";
import type { PathInput } from "@services/path/path";
import { editProfile, profileOf } from "@services/progress/profile";
import { ARTICLE_POINTS, markArticleRead } from "@services/progress/rules";
import { bitSkills, recordSkills } from "@services/progress/skills";
import { OpenProblem } from "@ui/Notice/OpenProblem";
import { Page } from "@ui/Page/Page";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { useLoaded, useStore } from "@ui/hooks/useStore";
import { useApp } from "../_shared/app";
import { AppShell } from "../_shared/AppShell";
import { param } from "../_shared/mount";
import { usePath } from "../_shared/usePath";

const toHub = () => { location.href = HREF.read; };

/** what to read after this one: an open one they have not read, from the same topic first */
function nextArticle({ catalog, state, plan }: PathInput, id: string) {
  const open = catalog.articles.filter(a => a.id !== id && !state.read?.[a.id] && !isLocked(a, plan)), chosen = new Set(profileOf(state).interests);
  return open.find(a => a.track === trackOf(id)) ?? open.find(a => chosen.has(a.track)) ?? null;
}

function Reading({ article, path }: { article: Article; path: PathInput }) {
  const app = useApp();
  useEffect(() => {
    document.title = `${article.title} — FluentVibes`;
    app.audio.warm([article.title, ...article.glossary.map(g => g.en)]);
  }, []);
  const finish = (): ArticleEnd => {
    const first = !app.progress.get().read?.[article.id];
    app.audio.stop();
    app.progress.update(s => markArticleRead(s, article.id, app.progress.today()));
    app.progress.update(s => recordSkills(s, bitSkills(s, path.catalog, path.plan), app.progress.today()));
    app.audio.sfx("done");
    setTimeout(app.celebrate, 900);
    return { points: first ? ARTICLE_POINTS : 0, next: nextArticle({ ...path, state: app.progress.get() }, article.id) };
  };
  return <ArticleReader article={article} onFinish={finish} onClose={() => { app.audio.stop(); toHub(); }} />;
}

function OpenArticle({ id, path }: { id: string; path: PathInput }) {
  const app = useApp(), [attempt, setAttempt] = useState(0), account = useStore(app.auth, a => a.state()).status;
  const [opened, setOpened] = useState<Article | null>(null), adult = useStore(app.progress, p => profileOf(p.get()).adult);
  // a locked article is asked for again after signing in or subscribing; an open one never reloads under the reader
  const r = useLoaded(() => loadArticle(app.content, id), `${attempt} ${account} ${path.plan}`);
  useEffect(() => { if (r?.ok) setOpened(r.article); }, [r]);
  if (!opened) {
    return (
      <Page>{r && !r.ok ? <OpenProblem error={r.error} what="المقالة دي" proHref={HREF.pro} back={{ href: HREF.read, text: "كل المقالات" }}
        onRetry={() => setAttempt(attempt + 1)} onSignIn={app.signIn} /> : <Skeleton rows={4} />}</Page>
    );
  }
  const track = path.catalog.tracks.find(t => t.id === trackOf(id));
  if (track?.explicit && !adult) return <AdultGate onConfirm={() => app.progress.update(s => editProfile(s, { adult: 1 }, Date.now()))} onBack={toHub} />;
  return <Reading article={opened} path={path} />;
}

export function ReadPage() {
  const path = usePath(), id = param("id");
  if (id) return path ? <OpenArticle id={id} path={path} /> : <Page><Skeleton rows={4} /></Page>;
  return (
    <AppShell tab="home">
      <Page wide title="قراءة" back={{ href: HREF.home, text: "الرئيسية" }} intro="مقالات بالإنجليزي عن المواضيع اللي بتحبها. دوس على أي كلمة أو تعبير تعرف معناه في مكانه.">
        {path ? <ArticleHub path={path} /> : <Skeleton />}
      </Page>
    </AppShell>
  );
}
