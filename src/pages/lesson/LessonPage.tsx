// Loads the lesson named in the address (?id=hp-01; ?id=demo = every type, for checks) and plays it.
// Wiring only: loading rules are in features/lesson/load.ts, saving in the progress service.
import { useEffect, useState } from "preact/hooks";
import type { ItemResult } from "@schema/result";
import type { Lesson } from "@schema/lesson";
import { CapabilitiesProvider } from "@exercises/_core/capabilities";
import { outcome } from "@exercises/_player/outcome";
import { LessonRunner } from "@features/lesson/LessonRunner";
import { LessonError } from "@features/lesson/LessonError";
import { loadLesson, type Loaded } from "@features/lesson/load";
import type { Services } from "@services/app";
import { addWords, markLessonDone } from "@services/progress/rules";
import { deviceFrom } from "../_shared/device";
import { DEMO } from "./demo";

const home = () => { location.href = "/"; };
const SFX = { solved: "right", mistake: "wrong", later: "done", done: "done" } as const;

function useLesson(s: Services, id: string, attempt: number): Loaded | null {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  useEffect(() => {
    let live = true;
    setLoaded(null);
    const p = id === "demo" ? Promise.resolve<Loaded>({ ok: true, lesson: DEMO }) : loadLesson(s.content, id);
    void p.then(r => {
      if (!live) return;
      if (!r.ok && r.error !== "sign_in" && r.error !== "pro_required") s.log.log(`lesson_${r.error}`, `${id} ${r.details?.[0] ?? ""}`.trim());
      setLoaded(r);
    });
    return () => { live = false; };
  }, [id, attempt]);   // eslint-disable-line -- s is the app's one services object
  return loaded;
}

function play(s: Services, lesson: Lesson) {
  const onItem = (itemId: string, results: ItemResult[]) => {
    const o = outcome(results);
    if (!o) return;
    s.progress.applyOutcome(lesson.id, itemId.slice(lesson.id.length + 1), o);
    s.audio.sfx(SFX[o.kind]);
  };
  const onFinish = ({ points }: { points: number }) => {
    const today = s.progress.today();
    s.progress.update(st => addWords(markLessonDone(st, lesson.id, points, today), lesson.words, today));
  };
  return <LessonRunner lesson={lesson} onItem={onItem} onFinish={onFinish} onClose={home} />;
}

export function LessonPage({ services, id }: { services: Services; id: string }) {
  const [attempt, setAttempt] = useState(0);
  const loaded = useLesson(services, id, attempt);
  if (!loaded) return <main data-src={__FILE__} aria-busy="true" />;
  if (!loaded.ok) {
    return <LessonError error={loaded.error} onRetry={() => setAttempt(a => a + 1)} onHome={home}
      onSignIn={() => void services.auth.signInWithGoogle().then(r => { if (r === "ok") setAttempt(a => a + 1); })} />;
  }
  return <CapabilitiesProvider value={deviceFrom(services.audio, services.speech)}>{play(services, loaded.lesson)}</CapabilitiesProvider>;
}
