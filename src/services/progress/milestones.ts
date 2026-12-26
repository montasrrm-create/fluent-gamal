// What deserves a small celebration, once each. Pure: state in → state out + what to show (celebrations.ts queues it).
import { pointsToday, rankOf, streakNow } from "./levels";
import type { State } from "./state";

export type CelebrationIcon = "trophy" | "star" | "target" | "flame" | "party-popper" | "medal" | "graduation-cap";
export interface Celebration { ic: CelebrationIcon; kicker: string; title: string; line: string; big?: 1 | undefined }
export interface Checked { state: State; earned: Celebration[] }

const RANK_LINE = ["", "بدأت تاخد على الإنجليزي. كمّل كده", "المذاكرة بقت عادة عندك، وده أهم حاجة", "إنت كده بتلمع",
  "مستواك بقى يفرّح، الناس هتاخد بالها", "بطل بجد. الكلام بقى بيطلع منك أسهل", "أسطورة. قليلين اللي بيوصلوا هنا", "خلاص، قربت تتكلم زي أهلها"];
const STREAKS = [
  { days: 3, title: "3 أيام ورا بعض", line: "العادة بدأت تتبني. ماتقطعهاش" },
  { days: 7, title: "أسبوع كامل", line: "أسبوع من غير ما تفوّت يوم. ده التزام بجد" },
  { days: 30, title: "شهر كامل", line: "30 يوم ورا بعض. إنت كده غيّرت حياتك فعلًا" },
  { days: 100, title: "100 يوم", line: "مية يوم. مفيش كلام يوصف ده" },
];
const POINTS_STEP = 250;

/** a milestone shown once ever: its key is remembered in S.cel (synced, so never repeated on another device) */
export function once(c: Checked, key: string, show: Celebration, today: string): Checked {
  if (c.state.cel[key]) return c;
  return { state: { ...c.state, cel: { ...c.state.cel, [key]: today } }, earned: [...c.earned, show] };
}

/** practised before celebrations existed: count from here, no flood of old ones */
function firstCount(s: State, today: string): State {
  const cel = { ...s.cel };
  if (s.xp > 0) {
    for (const x of STREAKS) if (streakNow(s, today) >= x.days) cel[`s${x.days}`] ??= today;
    if (Object.keys(s.done).length) cel["first"] ??= today;
  }
  return { ...s, cel, lvlSeen: rankOf(s.xp).index, ptsSeen: Math.floor(s.xp / POINTS_STEP) };
}
/** run once at start-up, before any new points */
export const prepare = (s: State, today: string): State => (s.lvlSeen === undefined ? firstCount(s, today) : s);

function rankUp(c: Checked): Checked {
  const r = rankOf(c.state.xp);
  if (r.index <= (c.state.lvlSeen ?? 0)) return c;
  return { state: { ...c.state, lvlSeen: r.index }, earned: [...c.earned, { ic: "trophy", kicker: "اترقّيت", title: `بقيت «${r.name}»`, line: RANK_LINE[r.index] ?? "كمّل، الجاي أحلى", big: 1 }] };
}
function points(c: Checked): Checked {
  const k = Math.floor(c.state.xp / POINTS_STEP);
  if (k <= (c.state.ptsSeen ?? 0)) return c;
  const show: Celebration[] = c.earned.some(e => e.big) ? [] : [{ ic: "star", kicker: "نقط", title: `${k * POINTS_STEP} نقطة`, line: "كل نقطة دي جملة فهمتها أو كلمة اتعلمتها" }];
  return { state: { ...c.state, ptsSeen: k }, earned: [...c.earned, ...show] };
}
function goal(c: Checked, today: string): Checked {
  if (pointsToday(c.state, today) < c.state.goal || c.state.goalHit === today) return c;
  return { state: { ...c.state, goalHit: today }, earned: [...c.earned, { ic: "target", kicker: "هدف النهارده", title: "خلّصت هدفك", line: "كده يومك اتحسب. أي حاجة زيادة دي بونص" }] };
}

/** after any points */
export function checkMilestones(s: State, today: string): Checked {
  const base = goal(points(rankUp({ state: prepare(s, today), earned: [] })), today);
  const days = streakNow(base.state, today);
  return STREAKS.filter(x => days >= x.days)
    .reduce((c, x) => once(c, `s${x.days}`, { ic: "flame", kicker: "أيامك ورا بعض", title: x.title, line: x.line }, today), base);
}

export interface LessonMilestoneInput {
  /** the finished lesson's track (name = its Bit Skill), and whether its skill was just earned */
  track: { id: string; name: string; finished: boolean };
  level: { name: string; finished: boolean };
}
export function lessonMilestones(s: State, x: LessonMilestoneInput, today: string): Checked {
  let c: Checked = { state: s, earned: [] };
  if (Object.keys(s.done).length === 1) c = once(c, "first", { ic: "party-popper", kicker: "أول درس", title: "أول درس خلص", line: "البداية دايمًا أصعب حتة، وإنت عدّيتها. الجاي أسهل وأحلى", big: 1 }, today);
  if (x.track.finished) c = once(c, `track-${x.track.id}`, { ic: "medal", kicker: "Bit Skill جديدة", title: x.track.name, line: "خلّصت المسار ده، والمهارة بقت في حصيلتك وفي شهادتك. حاجة تفرّح بجد", big: 1 }, today);
  if (x.level.finished) c = once(c, `lv-${x.level.name}`, { ic: "graduation-cap", kicker: "خلصت مستوى", title: `خلّصت مستوى ${x.level.name}`, line: "كده تقدر تطلع للمستوى اللي بعده. إحنا معاك", big: 1 }, today);
  return c;
}
