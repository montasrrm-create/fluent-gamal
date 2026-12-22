// grammar.html: the library; ?u=<unit>: one unit; ?go=1: a step of the personal path (afterwards → the next step).
import { useEffect, useState } from "react";
import type { GrammarUnit } from "@schema/grammar";
import { roundName, unpackRound } from "@exercises/_drill/place";
import { poolOf } from "@exercises/_drill/round";
import { loadUnit } from "@exercises/_drill/loadUnit";
import { GrammarHub } from "@features/grammar/GrammarHub";
import { UnitIntro } from "@features/grammar/UnitIntro";
import { HREF, stepHref } from "@services/path/links";
import { pathNext, type PathInput } from "@services/path/path";
import { openedBySelf, otherUnits, scopeUnits } from "@services/path/scope";
import { enterUnit, leaveUnit } from "@services/progress/place";
import { OpenProblem } from "@ui/Notice/OpenProblem";
import { Page } from "@ui/Page/Page";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { toast } from "@ui/Toast/toast";
import { useLoaded, useStore } from "@ui/hooks/useStore";
import { useApp } from "../_shared/app";
import { AppShell } from "../_shared/AppShell";
import { roundsIn } from "../_shared/device";
import { param } from "../_shared/mount";
import { useCelebrateOnOpen, useNeedsInterests, usePath } from "../_shared/usePath";
import { DrillRound } from "./DrillRound";

const UNIT_QUESTIONS = 12, MIX_QUESTIONS = 15;
const fromPath = param("go") === "1";

function Hub({ path }: { path: PathInput }) {
  const app = useApp(), asking = useNeedsInterests(path);
  const [mix, setMix] = useState<GrammarUnit[] | null>(null);
  useCelebrateOnOpen(mix === null);
  const start = async (ids: string[]) => {
    const all = await Promise.all(ids.map(id => loadUnit(app.content, id)));
    const units = all.flatMap(u => (u.ok ? [u.unit] : []));
    if (units.length) setMix(units); else toast("اتأكد من النت وجرّب تاني", "bad");
  };
  if (asking) return null;
  if (mix) return <DrillRound title="خلطة" units={mix} questions={MIX_QUESTIONS} onDone={() => setMix(null)} onClose={() => setMix(null)} />;
  return (
    <AppShell tab="home">
      <Page wide title="مكتبة القواعد" back={{ href: HREF.home, text: "الرئيسية" }}
        intro="شرح كل قاعدة بالتفصيل، وبعدين أسئلة كتير، وبعد كل إجابة تعرف ليه. الغلط بيرجعلك لحد ما يثبت.">
        <GrammarHub units={scopeUnits(path)} rest={otherUnits(path)} tracks={path.catalog.tracks} state={path.state} plan={path.plan} onMix={u => void start(u.map(x => x.id))} />
      </Page>
    </AppShell>
  );
}

function Unit({ unit, path }: { unit: GrammarUnit; path: PathInput }) {
  const app = useApp(), [playing, setPlaying] = useState(false);
  useEffect(() => {
    document.title = `${unit.title} — FluentVibes`;
    // from «كمّل» it is the current step; opened any other way it is the learner's own choice
    app.progress.update(s => (fromPath ? enterUnit(s, unit.id, Date.now()) : openedBySelf(s, unit, Date.now())));
  }, []);
  const done = () => {
    if (!fromPath) { setPlaying(false); return; }
    app.progress.update(s => leaveUnit(s, unit.id));
    location.href = stepHref(pathNext({ ...path, state: app.progress.get() }));
  };
  const pool = poolOf([unit]), left = unpackRound(roundsIn(app.store).read(roundName(pool, UNIT_QUESTIONS)), pool) !== null;
  if (playing) return <DrillRound title={unit.title} units={[unit]} questions={UNIT_QUESTIONS} onDone={done} onClose={() => setPlaying(false)} />;
  return (
    <AppShell tab="home">
      <Page back={fromPath ? { href: HREF.home, text: "الرئيسية" } : { href: HREF.grammar, text: "كل القواعد" }}>
        <UnitIntro unit={unit} track={path.catalog.tracks.find(t => t.id === unit.track)} state={path.state} questions={UNIT_QUESTIONS} left={left} onPlay={() => setPlaying(true)} />
      </Page>
    </AppShell>
  );
}

function OpenUnit({ id, path }: { id: string; path: PathInput }) {
  const app = useApp(), [attempt, setAttempt] = useState(0), account = useStore(app.auth, a => a.state()).status;
  const [opened, setOpened] = useState<GrammarUnit | null>(null);
  const r = useLoaded(() => loadUnit(app.content, id), `${attempt} ${account} ${path.plan}`);
  useEffect(() => { if (r?.ok) setOpened(r.unit); }, [r]);
  if (opened) return <Unit unit={opened} path={path} />;
  return (
    <AppShell tab="home">
      <Page>{r && !r.ok ? <OpenProblem error={r.error} what="التمرين ده" proHref={HREF.pro} back={{ href: HREF.grammar, text: "كل القواعد" }}
        onRetry={() => setAttempt(attempt + 1)} onSignIn={app.signIn} /> : <Skeleton />}</Page>
    </AppShell>
  );
}

export function GrammarPage() {
  const path = usePath(), id = param("u");
  if (!path) return <Page><Skeleton /></Page>;
  return id ? <OpenUnit id={id} path={path} /> : <Hub path={path} />;
}
