// practice.html?type=gaps: rounds of one exercise type, from the lessons this learner may open.
import { useMemo, useState } from "preact/hooks";
import type { AnyKind } from "@exercises/_core/kind";
import { practiceCounts, practiceKind } from "@exercises/_player/practice";
import { saveItem, soundOf } from "@exercises/_player/saved";
import { loadLesson } from "@exercises/loadLesson";
import { PracticeRound } from "@features/practice/PracticeRound";
import { rankLessons } from "@features/practice/rank";
import { buildRound } from "@features/practice/round";
import { saveCounts } from "@services/content/counts";
import { HREF } from "@services/path/links";
import type { PathInput } from "@services/path/path";
import { addXP } from "@services/progress/rules";
import { LinkButton } from "@ui/Button/LinkButton";
import { Notice } from "@ui/Notice/Notice";
import { Page } from "@ui/Page/Page";
import { Skeleton } from "@ui/Skeleton/Skeleton";
import { useLoaded } from "@ui/hooks/useStore";
import { useApp } from "../_shared/app";
import { param } from "../_shared/mount";
import { usePath } from "../_shared/usePath";

const Nothing = ({ title, body }: { title: string; body: string }) =>
  <Page><Notice icon="search" title={title} body={body}><LinkButton href={HREF.home} variant="primary" block icon="house">ارجع للرئيسية</LinkButton></Notice></Page>;

function Rounds({ kind, path }: { kind: AnyKind; path: PathInput }) {
  const app = useApp(), [round, setRound] = useState(0);
  const seen = useMemo(() => new Set<string>(), []);
  const load = async (id: string) => {
    const r = await loadLesson(app.content, id);
    if (!r.ok) return null;
    if (!path.catalog.lessons.find(l => l.id === id)?.counts) saveCounts(app.store, id, practiceCounts(r.lesson));
    return r.lesson;
  };
  const plan = useLoaded(() => buildRound(kind, rankLessons(path), load, seen), round);
  if (!plan) return <Page><Skeleton /></Page>;
  if (!plan.plays.length && !plan.content) return <Nothing title="مفيش تمارين من النوع ده دلوقتي" body="جرّب نوع تاني من الرئيسية، أو كمّل مسارك." />;
  return (
    <PracticeRound key={round} kind={kind} plan={plan} onAgain={() => setRound(round + 1)} onClose={() => { location.href = HREF.home; }}
      onSave={(p, r) => { saveItem(app.progress, { lesson: p.lesson.id, title: p.lesson.title }, r, Date.now()); app.audio.sfx(soundOf(r)); }}
      onPoints={n => app.progress.update(s => addXP(s, n, app.progress.today()))}
      onEnd={() => { app.audio.sfx("done"); app.celebrate(); }} />
  );
}

export function PracticePage() {
  const type = param("type") ?? "", kind = practiceKind(type), path = usePath();
  if (type === "grammar") { location.replace(HREF.grammar); return null; }
  if (!kind) return <Nothing title="نوع التمرين ده مش موجود" body="يمكن اللينك قديم. اختار نوع تمرين من الرئيسية." />;
  return path ? <Rounds kind={kind} path={path} /> : <Page><Skeleton /></Page>;
}
