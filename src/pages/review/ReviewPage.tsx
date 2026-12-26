// المراجعة: the hub, or the session the learner started.
import { useState } from "react";
import { MistakesRound } from "@features/review/MistakesRound";
import { ReviewHub, type Session } from "@features/review/ReviewHub";
import { WordsRound } from "@features/review/WordsRound";
import type { PathInput } from "@services/path/path";
import { reviewMistakes } from "@services/path/scope";
import { dueWords, savedWords } from "@services/progress/srs";
import { Page } from "@ui/Page/Page";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { useApp } from "../_shared/app";
import { AppShell } from "../_shared/AppShell";
import { useCelebrateOnOpen, usePath } from "../_shared/usePath";

const listOf = (x: PathInput, later: boolean) => reviewMistakes(x).filter(m => m.skipped === later);

function Review({ path }: { path: PathInput }) {
  const app = useApp(), { progress, content } = app, s = path.state;
  const [session, setSession] = useState<Session | null>(null);
  useCelebrateOnOpen(session === null);
  const close = () => { app.audio.stop(); setSession(null); };
  if (session === "words" || session === "all-words") {
    return <WordsRound words={session === "words" ? dueWords(s, progress.today()) : savedWords(s)} progress={progress} content={content} onEnd={app.celebrate} onClose={close} />;
  }
  if (session) {
    const later = session === "later";
    return <MistakesRound items={listOf(path, later)} list={later ? "سبتها لبعدين" : "غلطاتك"} progress={progress} content={content}
      left={() => listOf({ ...path, state: progress.get() }, later).length} onEnd={app.celebrate} onClose={close} />;
  }
  const waiting = { mistakes: listOf(path, false).length, later: listOf(path, true).length, due: dueWords(s, progress.today()).length, words: savedWords(s).length };
  return (
    <AppShell tab="review">
      <Page wide tab title="المراجعة" intro="دقيقتين هنا كل يوم بيثبّتوا اللي اتعلمته."><ReviewHub waiting={waiting} onStart={setSession} /></Page>
    </AppShell>
  );
}

export function ReviewPage() {
  const path = usePath();
  return path ? <Review path={path} /> : <AppShell tab="review"><Page wide tab title="المراجعة"><Skeleton /></Page></AppShell>;
}
