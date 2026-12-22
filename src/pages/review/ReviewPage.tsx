// المراجعة: the hub, or the session the learner started.
import { useState } from "preact/hooks";
import { MistakesRound } from "@features/review/MistakesRound";
import { ReviewHub, type Session } from "@features/review/ReviewHub";
import { WordsRound } from "@features/review/WordsRound";
import { Shell } from "@features/shell/Shell";
import { openMistakes } from "@services/progress/mistakes";
import type { State } from "@services/progress/state";
import { dueWords, savedWords } from "@services/progress/srs";
import { Page } from "@ui/Page/Page";
import { useStore } from "@ui/hooks/useStore";
import { useApp } from "../_shared/app";
import { useCelebrateOnOpen } from "../_shared/usePath";

const listOf = (s: State, later: boolean) => openMistakes(s).filter(m => m.skipped === later);

export function ReviewPage() {
  const app = useApp(), { progress, content } = app;
  const [session, setSession] = useState<Session | null>(null);
  const s = useStore(progress, p => p.get());
  useCelebrateOnOpen(session === null);
  const close = () => { app.audio.stop(); setSession(null); };
  if (session === "words" || session === "all-words") {
    return <WordsRound words={session === "words" ? dueWords(s, progress.today()) : savedWords(s)} progress={progress} onEnd={app.celebrate} onClose={close} />;
  }
  if (session) {
    const later = session === "later";
    return <MistakesRound items={listOf(s, later)} list={later ? "سبتها لبعدين" : "غلطاتك"} progress={progress} content={content}
      left={() => listOf(progress.get(), later).length} onEnd={app.celebrate} onClose={close} />;
  }
  const waiting = { mistakes: listOf(s, false).length, later: listOf(s, true).length, due: dueWords(s, progress.today()).length, words: savedWords(s).length };
  return (
    <Shell progress={progress} auth={app.auth} tab="review">
      <Page wide title="المراجعة" intro="دقيقتين هنا كل يوم بيثبّتوا اللي اتعلمته."><ReviewHub waiting={waiting} onStart={setSession} /></Page>
    </Shell>
  );
}
