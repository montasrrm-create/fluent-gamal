// The first visit: welcome → interests → level test → result. From the profile: ?step=interests or ?step=test only.
import { useEffect, useState } from "preact/hooks";
import type { Level } from "@schema/level";
import { Interests } from "@features/start/Interests";
import { testResult, type Test } from "@features/start/placement";
import { PlacementTest } from "@features/start/PlacementTest";
import { Result } from "@features/start/Result";
import { TestIntro } from "@features/start/TestIntro";
import { Welcome } from "@features/start/Welcome";
import { HREF, stepHref } from "@services/path/links";
import { pathNext, startLevel, type PathInput } from "@services/path/path";
import { editProfile, profileOf } from "@services/progress/profile";
import { recordMistake } from "@services/progress/rules";
import type { State } from "@services/progress/state";
import { FocusPage } from "@ui/FocusPage/FocusPage";
import { Page } from "@ui/Page/Page";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { toast } from "@ui/Toast/toast";
import { useLoaded, useStore } from "@ui/hooks/useStore";
import { useApp } from "../_shared/app";
import { param } from "../_shared/mount";
import { SignInNudge } from "../_shared/Nudges";
import { usePath } from "../_shared/usePath";

type View = "welcome" | "interests" | "intro" | "test" | "result";
const only = param("step");

function firstView(s: State): View {
  if (only === "interests") return "interests";
  if (only === "test" || profileOf(s).interests.length) return "intro";
  return "welcome";
}
const toProfile = () => { location.href = HREF.profile; };

/** the level is known: save it; a retest starts from a fresh place */
const saveLevel = (level: Level, tested: string | null, now: number) => (s: State): State => ({
  ...editProfile(s, { level, onb: 1, ...(tested ? { tested } : {}) }, now),
  ...(only === "test" ? { cur: null } : {}),
});

/** signing in here with an account that already finished these steps → straight home */
function useAlreadyKnown(view: View): void {
  const known = useStore(useApp().progress, p => profileOf(p.get()).onboarded);
  useEffect(() => { if (known && !only && view !== "result") location.replace(HREF.home); }, [known, view]);
}

function ResultView({ path, done }: { path: PathInput; done: Test | null }) {
  const guest = useStore(useApp().auth, a => a.state()).status === "guest", next = pathNext(path);
  const score = done && { right: done.log.filter(a => a.right).length, of: done.log.length };
  return (
    <Page>
      <Result level={profileOf(path.state).level ?? "A1"} startAt={startLevel(path)} score={score}
        next={{ href: stepHref(next), text: next ? "يلا أول تمرين" : "الرئيسية" }}>{guest && <SignInNudge />}</Result>
    </Page>
  );
}

function InterestsView({ path, onBack, onNext }: { path: PathInput; onBack: () => void; onNext: () => void }) {
  const { progress } = useApp(), alone = only === "interests";
  const save = (interests: string[]) => {
    progress.update(s => editProfile(s, { interests }, Date.now()));
    if (alone) toProfile(); else onNext();
  };
  return (
    <FocusPage closeLabel="رجوع" onClose={alone ? toProfile : onBack}>
      <Interests tracks={path.catalog.tracks} chosen={profileOf(path.state).interests} action={alone ? "احفظ" : "كمّل"} onSave={save} />
    </FocusPage>
  );
}

function Steps({ path }: { path: PathInput }) {
  const app = useApp(), [view, setView] = useState<View>(() => firstView(app.progress.get())), [done, setDone] = useState<Test | null>(null);
  const account = useStore(app.auth, a => a.state()), [attempt, setAttempt] = useState(0);
  const bank = useLoaded(() => app.content.placement(), attempt);
  useAlreadyKnown(view);
  const finish = (level: Level, t: Test | null) => {
    setView("result");
    setDone(t);
    app.progress.update(saveLevel(level, t ? app.progress.today() : null, Date.now()));
    app.audio.sfx("done");
  };
  const startTest = () => {
    if (bank?.length) { setView("test"); return; }
    toast("اتأكد من النت وجرّب تاني", "bad");
    setAttempt(attempt + 1);
  };
  if (view === "result") return <ResultView path={path} done={done} />;
  if (view === "interests") return <InterestsView path={path} onBack={() => setView("welcome")} onNext={() => setView("intro")} />;
  if (view === "test" && bank) {
    return <PlacementTest bank={bank} onClose={() => { app.audio.stop(); setView("intro"); }} onDone={t => finish(testResult(t), t)}
      onWrong={(key, m) => app.progress.update(s => recordMistake(s, key, { ...m }, Date.now()))} />;
  }
  if (view === "welcome") {
    return <Page><Welcome name={account.status === "signed-in" ? account.user.name || account.user.email : null} onGo={() => setView("interests")} onSignIn={app.signIn} /></Page>;
  }
  return (
    <FocusPage closeLabel="رجوع" onClose={only === "test" ? toProfile : () => setView("interests")}>
      <TestIntro ready={bank !== null} onStart={startTest} onSkip={() => finish("A1", null)} />
    </FocusPage>
  );
}

export function StartPage() {
  const path = usePath();
  return path ? <Steps path={path} /> : <Page><Skeleton /></Page>;
}
