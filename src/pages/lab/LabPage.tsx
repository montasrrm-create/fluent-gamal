// lab.html: every lab; ?id=<lab>: one of them.
import { useEffect, useState } from "react";
import { keysOf, trackOf, type Lab } from "@exercises/_lab/lab";
import { loadLab } from "@exercises/_lab/load";
import { AdultGate } from "@features/lesson/AdultGate";
import type { LabResult } from "@features/lab/LabEnd";
import { LabHub } from "@features/lab/LabHub";
import { LabPlayer } from "@features/lab/LabPlayer";
import { isLocked } from "@services/content/plan";
import { HREF } from "@services/path/links";
import type { PathInput } from "@services/path/path";
import { finishLab, labOf, labScore, openLabStep, restartLab, saveLabAnswer, skillsOf } from "@services/progress/lab";
import { editProfile, profileOf } from "@services/progress/profile";
import { OpenProblem } from "@ui/Notice/OpenProblem";
import { Page } from "@ui/Page/Page";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { useLoaded, useStore } from "@ui/hooks/useStore";
import { useApp, type App } from "../_shared/app";
import { AppShell } from "../_shared/AppShell";
import { param } from "../_shared/mount";
import { usePath } from "../_shared/usePath";

const toHub = () => { location.href = HREF.labs; };
const moment = (app: App) => ({ at: Date.now(), today: app.progress.today() });

/** saves the result and says what the end screen shows; the points are what this visit added */
function finish(app: App, lab: Lab, { catalog, plan }: PathInput, before: number): LabResult {
  const keys = keysOf(lab), entry = labOf(app.progress.get(), lab.id), r = labScore(entry, keys);
  app.progress.update(s => finishLab(s, lab.id, r.score, moment(app)));
  const state = app.progress.get(), skills = skillsOf(keys.flatMap(k => entry.a[k] ?? [])), weak = new Set(skills.filter(s => s.weak).map(s => s.skill));
  const lessons = new Set(lab.steps.filter(s => weak.has(s.skill)).flatMap(s => s.lesson ?? []));
  const open = catalog.labs.filter(l => l.id !== lab.id && !state.lab?.[l.id]?.done && !isLocked(l, plan));
  return { ...r, best: labOf(state, lab.id).best ?? r.score, points: state.xp - before, questions: keys.length, skills,
    study: catalog.lessons.filter(l => lessons.has(l.id)), next: open.find(l => l.track === trackOf(lab.id)) ?? null };
}

function Playing({ lab, path }: { lab: Lab; path: PathInput }) {
  const app = useApp(), [before] = useState(() => app.progress.get().xp);
  useEffect(() => { document.title = `${lab.ar} — FluentVibes`; }, []);
  return (
    <LabPlayer lab={lab} entry={labOf(path.state, lab.id)}
      onAnswer={(key, skill, patch) => app.progress.update(s => saveLabAnswer(s, { lab: lab.id, key, skill }, patch, moment(app)))}
      onChecked={g => { if (!g.short) app.audio.sfx(g.ok ? "right" : "wrong"); }}
      onStep={step => app.progress.update(s => openLabStep(s, lab.id, step, Date.now()))}
      onFinish={() => { const r = finish(app, lab, path, before); app.audio.sfx("done"); setTimeout(app.celebrate, 900); return r; }}
      onAgain={() => app.progress.update(s => restartLab(s, lab.id, Date.now()))} onClose={toHub} />
  );
}

function OpenLab({ id, path }: { id: string; path: PathInput }) {
  const app = useApp(), [attempt, setAttempt] = useState(0), account = useStore(app.auth, a => a.state()).status;
  const [opened, setOpened] = useState<Lab | null>(null);
  // a locked lab is asked for again after signing in or subscribing; an open one never reloads under the learner
  const r = useLoaded(() => loadLab(app.content, id), `${attempt} ${account} ${path.plan}`);
  useEffect(() => { if (r?.ok) setOpened(r.lab); }, [r]);
  if (!opened) {
    return (
      <Page>{r && !r.ok ? <OpenProblem error={r.error} what="النشاط ده" proHref={HREF.pro} back={{ href: HREF.labs, text: "كل التطبيقات العملية" }}
        onRetry={() => setAttempt(attempt + 1)} onSignIn={app.signIn} /> : <Skeleton rows={4} />}</Page>
    );
  }
  const track = path.catalog.tracks.find(t => t.id === trackOf(id));
  if (track?.explicit && !profileOf(path.state).adult) return <AdultGate onConfirm={() => app.progress.update(s => editProfile(s, { adult: 1 }, Date.now()))} onBack={toHub} />;
  return <Playing lab={opened} path={path} />;
}

export function LabPage() {
  const path = usePath(), id = param("id");
  if (id) return path ? <OpenLab id={id} path={path} /> : <Page><Skeleton rows={4} /></Page>;
  return (
    <AppShell tab="home">
      <Page wide title="تطبيق عملي" back={{ href: HREF.home, text: "الرئيسية" }} intro="مهام زي شغل المبرمجين: افتح الـ documentation الحقيقية، طلّع منها اللي محتاجه، وخد قرارك.">
        {path ? <LabHub path={path} /> : <Skeleton />}
      </Page>
    </AppShell>
  );
}
