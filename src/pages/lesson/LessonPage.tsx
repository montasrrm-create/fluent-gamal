// The lesson named in the address (?id=hp-01; ?id=demo = every type, for checks). Wiring only: loading is loadAll.ts,
// saving is save.ts, playing is features/lesson.
import { useEffect, useMemo, useState } from "react";
import { CapabilitiesProvider } from "@exercises/_core/capabilities";
import { saveItem, soundOf, type ItemRecord } from "@exercises/_player/saved";
import { AdultGate } from "@features/lesson/AdultGate";
import { LessonRunner } from "@features/lesson/LessonRunner";
import { HREF } from "@services/path/links";
import { drillAllowed, openedBySelf } from "@services/path/scope";
import { lessonPlace } from "@services/progress/place";
import { editProfile, profileOf } from "@services/progress/profile";
import { OpenProblem } from "@ui/Notice/OpenProblem";
import { Page } from "@ui/Page/Page";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { useLoaded, useStore } from "@ui/hooks/useStore";
import { useApp } from "../_shared/app";
import { deviceFrom, roundsIn } from "../_shared/device";
import { param } from "../_shared/mount";
import { Nudges } from "../_shared/Nudges";
import { loadAll, spoken, type LessonReady } from "./loadAll";
import { finish, isOnPath, saveStep, type Playing } from "./save";

const goHome = () => { location.href = HREF.home; };

function Player({ ready }: { ready: Extract<LessonReady, { ok: true }> }) {
  const app = useApp();
  const { lesson, track, catalog } = ready;
  // the lesson's grammar step may belong to a topic they did not choose: then the lesson goes without it
  const unit = useMemo(() => (ready.unit && drillAllowed(app.progress.get(), lesson.track, ready.unit.track) ? ready.unit : null), []);
  const playing = useMemo<Playing>(() => ({ lesson, track, catalog, onPath: isOnPath(app, catalog, lesson.id, param("from") === "path"), openedAt: Date.now() }), []);
  const startAt = useMemo(() => lessonPlace(app.progress.get(), app.store, lesson.id), []);
  const device = useMemo(() => deviceFrom(app.audio, app.speech, {
    rounds: roundsIn(app.store),
    draft: {
      read: () => app.progress.get().missions[lesson.id] ?? "",
      save: text => app.progress.update(s => ({ ...s, missions: { ...s.missions, [lesson.id]: text } })),
    },
  }), []);
  useEffect(() => {
    document.title = `${lesson.title} — FluentVibes`;
    app.audio.warm(spoken(lesson));
    if (param("from") !== "path") app.progress.update(s => openedBySelf(s, lesson, Date.now()));
  }, []);
  const onItem = (r: ItemRecord) => {
    saveItem(app.progress, { lesson: lesson.id, title: lesson.title }, r, Date.now());
    app.audio.sfx(soundOf(r));
  };
  return (
    <CapabilitiesProvider value={device}>
      <LessonRunner lesson={lesson} track={track} unit={unit} progress={app.progress} startAt={startAt} onItem={onItem} onClose={goHome}
        onStep={step => { device.stop(); saveStep(app, playing, step); }}
        onFinish={summary => { device.stop(); const end = finish(app, playing, summary); setTimeout(app.celebrate, 900); return end; }}
        endExtra={<Nudges first="signIn" />} />
    </CapabilitiesProvider>
  );
}

export function LessonPage() {
  const app = useApp(), id = param("id") ?? "";
  const [attempt, setAttempt] = useState(0);
  const account = useStore(app.auth, a => a.state()).status, plan = useStore(app.plan, p => p.get());
  const [opened, setOpened] = useState<LessonReady | null>(null);
  // a locked lesson is asked for again after signing in or subscribing; an open one never reloads under the learner
  const loaded = useLoaded(() => (opened ? Promise.resolve(opened) : loadAll(app, id)), opened ? "open" : `${attempt} ${account} ${plan}`);
  useEffect(() => { if (loaded?.ok) setOpened(loaded); }, [loaded]);
  const adult = useStore(app.progress, p => profileOf(p.get()).adult);
  const ready = opened ?? loaded;
  if (!ready) return <Page><Skeleton rows={4} /></Page>;
  if (!ready.ok) {
    return (
      <Page><OpenProblem error={ready.error} what="الدرس ده" proHref={HREF.pro} back={{ href: HREF.home, text: "الرئيسية" }}
        onRetry={() => setAttempt(attempt + 1)} onSignIn={app.signIn} /></Page>
    );
  }
  if (ready.track?.explicit && !adult) return <AdultGate onConfirm={() => app.progress.update(s => editProfile(s, { adult: 1 }, Date.now()))} onBack={goHome} />;
  return <Player ready={ready} />;
}
