// TypeScript port of mergeState() from server/modules/progress/merge.ts. It must stay IDENTICAL:
// the server runs the original on every save, and merge.test.ts compares both on many fixtures.
// Guest progress merged into an account, or two devices saving the same account, never lose anything:
// union of finished lessons, max XP, newest SRS answer, mistakes / profile / resume point by last edit.

import { mergeLabs, type LabLike } from "./mergeLab";

/** the goal a new device starts with (emptyState in state.ts) */
const NEW_GOAL = 50;
type Rec<T> = Record<string, T>;
interface SrsLike { at?: number; box?: number; due?: string | number; [k: string]: unknown }
interface GramLike { b?: Rec<number>; rounds?: number; best?: number; [k: string]: unknown }
interface StampedLike { at?: number; [k: string]: unknown }
interface PracLike extends StampedLike { n?: number; s?: string[] }

/** the fields the merge reads; anything else is carried over from `b` untouched */
export interface Mergeable {
  xp?: number; done?: Rec<unknown>; missions?: Rec<string>; srs?: Rec<SrsLike>; gram?: Rec<GramLike>;
  streak?: { last?: string | null; count?: number }; daily?: { date?: string | null; xp?: number };
  profile?: StampedLike | null; cur?: StampedLike | null; mist?: Rec<StampedLike>; cel?: Rec<unknown>;
  own?: Rec<unknown>; read?: Rec<unknown>; lab?: Rec<LabLike>; prac?: Rec<PracLike>;
  goal?: number; sound?: unknown; speed?: number | string | undefined; lvlSeen?: number | null; ptsSeen?: number | null; goalHit?: string; setAt?: number;
  [k: string]: unknown;
}

/** JavaScript's own `>` (mixed types, undefined → false), exactly as the original compares */
const gt = (p: unknown, q: unknown): boolean => (p as number) > (q as number);

const later = <T extends StampedLike>(x: T | null | undefined, y: T | null | undefined) =>
  !x ? y : !y ? x : (x.at || 0) >= (y.at || 0) ? x : y;

function mergeMissions(a: Mergeable, b: Mergeable): Rec<string> {
  const m: Rec<string> = Object.assign({}, b.missions);
  for (const k in a.missions || {}) if ((a.missions?.[k] || "").length > (m[k] || "").length) m[k] = a.missions?.[k] as string;
  return m;
}

function mergeSrs(a: Mergeable, b: Mergeable): Rec<SrsLike> {
  const m: Rec<SrsLike> = Object.assign({}, b.srs);
  for (const k in a.srs || {}) {
    const x = (a.srs as Rec<SrsLike>)[k] as SrsLike, y = m[k];
    if (!y || (x.at && y.at ? gt(x.at, y.at) : gt(x.box, y.box) || (x.box === y.box && gt(x.due, y.due)))) m[k] = x;
  }
  return m;
}

function mergeGram(a: Mergeable, b: Mergeable): Rec<GramLike> {
  const m: Rec<GramLike> = Object.assign({}, b.gram);
  for (const u in a.gram || {}) {
    const x = (a.gram as Rec<GramLike>)[u] as GramLike, y = m[u];
    if (!y) { m[u] = x; continue; }
    const bx: Rec<number> = Object.assign({}, y.b);
    for (const i in x.b) bx[i] = Math.max((x.b as Rec<number>)[i] as number, bx[i] || 0);
    m[u] = { b: bx, rounds: Math.max(x.rounds || 0, y.rounds || 0), best: Math.max(x.best || 0, y.best || 0) };
  }
  return m;
}

type Streak = NonNullable<Mergeable["streak"]>;
/** same last day (or none): the longer count */
const streakTie = (sa: Streak, sb: Streak): Streak => ({ last: sa.last || sb.last || null, count: Math.max(sa.count || 0, sb.count || 0) });

function mergeStreak(a: Mergeable, b: Mergeable): Streak {
  const sa = a.streak || {}, sb = b.streak || {};
  return (sa.last || "") > (sb.last || "") ? sa : (sb.last || "") > (sa.last || "") ? sb : streakTie(sa, sb);
}

function mergeDaily(a: Mergeable, b: Mergeable): Mergeable["daily"] {
  const da = a.daily || {}, dbb = b.daily || {};
  return da.date === dbb.date ? { date: da.date, xp: Math.max(da.xp || 0, dbb.xp || 0) } : ((da.date || "") > (dbb.date || "") ? da : dbb);
}

function mergeMist(a: Mergeable, b: Mergeable): Rec<StampedLike> {
  const m: Rec<StampedLike> = Object.assign({}, b.mist);
  for (const k in a.mist || {}) m[k] = later(a.mist?.[k], m[k]) as StampedLike;
  return m;
}

/** per type the later round wins; within one cycle what either device has seen stays seen */
function mergePrac(a: Rec<PracLike> = {}, b: Rec<PracLike> = {}): Rec<PracLike> {
  const m: Rec<PracLike> = Object.assign({}, b);
  for (const k in a) {
    const x = a[k] as PracLike, y = m[k];
    if (!y) { m[k] = x; continue; }
    const win = later(x, y) as PracLike, other = win === x ? y : x;
    m[k] = (win.n || 0) === (other.n || 0) ? { ...win, s: [...new Set([...(win.s || []), ...(other.s || [])])] } : win;
  }
  return m;
}

function mergeCounters(a: Mergeable, b: Mergeable, m: Mergeable): void {
  (["lvlSeen", "ptsSeen"] as const).forEach(k => { if (a[k] != null || b[k] != null) m[k] = Math.max(a[k] || 0, b[k] || 0); });
  if (a.setAt || b.setAt) m.setAt = Math.max(a.setAt || 0, b.setAt || 0);
  if (a.goalHit || b.goalHit) m.goalHit = (a.goalHit || "") > (b.goalHit || "") ? a.goalHit : b.goalHit;
}

/** goal, voice speed and sounds: the device that changed them last wins. Saved before `setAt` existed: the first copy wins,
 *  but the goal every new device starts with never replaces a chosen one */
function mergeSettings(a: Mergeable, b: Mergeable): Pick<Mergeable, "goal" | "sound" | "speed"> {
  const [x, y] = (a.setAt || 0) >= (b.setAt || 0) ? [a, b] : [b, a];
  const chosen = x.setAt || x.goal !== NEW_GOAL;
  return { goal: chosen ? x.goal || y.goal : y.goal || x.goal, sound: x.sound !== undefined ? x.sound : y.sound, speed: x.speed || y.speed };
}

/** fields that exist only once something wrote them */
function mergeExtras(a: Mergeable, b: Mergeable, m: Mergeable): void {
  if (a.own || b.own) m.own = Object.assign({}, b.own, a.own);
  if (a.read || b.read) m.read = Object.assign({}, a.read, b.read);
  if (a.lab || b.lab) m.lab = mergeLabs(a.lab, b.lab);
  if (a.prac || b.prac) m.prac = mergePrac(a.prac, b.prac);
}

/** merge two saved progress objects (local + account copy) without losing anything; pure */
export function mergeState<T extends Mergeable>(a: T | null | undefined, b: T | null | undefined): T | null | undefined {
  if (!b) return a; if (!a) return b;
  const m: Mergeable = Object.assign({}, b, mergeSettings(a, b));
  m.xp = Math.max(a.xp || 0, b.xp || 0);
  m.done = Object.assign({}, a.done, b.done);
  m.missions = mergeMissions(a, b);
  m.srs = mergeSrs(a, b);
  m.gram = mergeGram(a, b);
  m.streak = mergeStreak(a, b);
  m.daily = mergeDaily(a, b);
  m.profile = later(a.profile, b.profile);
  m.cur = later(a.cur, b.cur);
  m.mist = mergeMist(a, b);
  m.cel = Object.assign({}, b.cel, a.cel);
  mergeCounters(a, b, m);
  mergeExtras(a, b, m);
  delete m.celQ;
  return m as T;
}
