// practice.html?type=gaps: rounds of one exercise type from the learner's lessons, continuing where they stopped.
import { useState } from "react";
import type { AnyKind } from "@exercises/_core/kind";
import { practiceCounts, practiceKind } from "@exercises/_player/practice";
import { saveItem, soundOf } from "@exercises/_player/saved";
import { loadLesson } from "@exercises/loadLesson";
import { PracticeRound } from "@features/practice/PracticeRound";
import { countItems, rankLessons, seenCounts } from "@features/practice/rank";
import { dealRound, type Dealt } from "@features/practice/round";
import { readCounts, saveCounts } from "@services/content/counts";
import { HREF } from "@services/path/links";
import type { PathInput } from "@services/path/path";
import { closeRound, practiceOf, practised, putPractice, readThrough } from "@services/progress/practice";
import { addXP } from "@services/progress/rules";
import { LinkButton } from "@ui/Button/LinkButton";
import { Notice } from "@ui/Notice/Notice";
import { Page } from "@ui/Page/Page";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { useLoaded } from "@ui/hooks/useStore";
import { useApp, type App } from "../_shared/app";
import { param } from "../_shared/mount";
import { useNeedsInterests, usePath } from "../_shared/usePath";

const Nothing = ({ title, body }: { title: string; body: string }) =>
  <Page><Notice icon="search" title={title} body={body}><LinkButton href={HREF.home} variant="primary" block icon="house">ارجع للرئيسية</LinkButton></Notice></Page>;

async function deal(app: App, kind: AnyKind, path: PathInput) {
  const load = async (id: string) => {
    const r = await loadLesson(app.content, id);
    if (!r.ok) return null;
    if (!path.catalog.lessons.find(l => l.id === id)?.counts) saveCounts(app.store, id, practiceCounts(r.lesson));
    return r.lesson;
  };
  const state = app.progress.get(), known = new Set(path.catalog.lessons.map(l => l.id));
  const { plan, save } = await dealRound({ kind, cards: rankLessons({ ...path, state }), load, known }, practiceOf(state, kind.type));
  if (save) app.progress.update(s => putPractice(s, kind.type, save));
  return plan;
}

/** what a round writes into progress as it goes */
function saversOf(app: App, type: string) {
  const { progress, audio } = app;
  return {
    onSave: (p: Dealt, r: Parameters<typeof saveItem>[2], right: number) => {
      saveItem(progress, { lesson: p.lesson.id, title: p.lesson.title }, r, Date.now());
      progress.update(s => practised(s, type, { id: p.id, right, points: r.outcome.points }, Date.now()));
      audio.sfx(soundOf(r));
    },
    onRead: (id: string, points: number) => progress.update(s => readThrough(addXP(s, points, progress.today()), type, { id, points }, Date.now())),
    onEnd: () => { progress.update(s => closeRound(s, type, Date.now())); audio.sfx("done"); app.celebrate(); },
  };
}

function Rounds({ kind, path }: { kind: AnyKind; path: PathInput }) {
  const app = useApp(), [round, setRound] = useState(0);
  const plan = useLoaded(() => deal(app, kind, path), round);
  if (!plan) return <Page><Skeleton /></Page>;
  if (!plan.plays.length && !plan.content) return <Nothing title="مفيش تمارين من النوع ده دلوقتي" body="جرّب نوع تاني من الرئيسية، أو كمّل مسارك." />;
  const now = { ...path, state: app.progress.get() }, known = readCounts(app.store);
  const total = countItems(now, known)[kind.type] ?? 0, done = Math.min(total, seenCounts(now, known)[kind.type] ?? 0);
  return (
    <PracticeRound key={round} kind={kind} plan={plan} status={`${kind.name}: خلّصت ${done} من ${total}`} {...saversOf(app, kind.type)}
      onAgain={() => setRound(round + 1)} onClose={() => { location.href = HREF.home; }} />
  );
}

export function PracticePage() {
  const type = param("type") ?? "", kind = practiceKind(type), path = usePath(), asking = useNeedsInterests(path);
  if (type === "grammar") { location.replace(HREF.grammar); return null; }
  if (!kind) return <Nothing title="نوع التمرين ده مش موجود" body="يمكن اللينك قديم. اختار نوع تمرين من الرئيسية." />;
  if (asking) return null;
  return path ? <Rounds kind={kind} path={path} /> : <Page><Skeleton /></Page>;
}
