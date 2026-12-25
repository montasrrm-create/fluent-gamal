// Merge of two copies of one learner's progress (guest + account, or two devices): never loses anything.
// Union of finished lessons, max XP, newest review answer, mistakes / profile / resume point by last edit.
// The browser has the same rules (src/services/progress/merge.ts); a test compares them.
import { mergeLabs, type LabLike } from "./mergeLab.ts";

/** the goal a new device starts with */
const NEW_GOAL = 50;
type Dict<T> = Record<string, T>;
interface Srs { box: number; due: string | number; at?: number }
interface Gram { b?: Dict<number>; rounds?: number; best?: number }
interface Streak { last?: string | null; count?: number }
interface Daily { date?: string; xp?: number }
type Edited = { at?: number } | null | undefined;
interface Prac { at?: number; n?: number; s?: string[] }
export interface ProgressState extends Dict<unknown> {
  xp?: number; goal?: unknown; sound?: unknown; speed?: unknown;
  done?: Dict<unknown>; missions?: Dict<string>; srs?: Dict<Srs>; gram?: Dict<Gram>; mist?: Dict<Edited>; cel?: Dict<unknown>;
  own?: Dict<unknown>; read?: Dict<unknown>; lab?: Dict<LabLike>; prac?: Dict<Prac>;
  streak?: Streak; daily?: Daily; profile?: Edited; cur?: Edited; goalHit?: string; setAt?: number; lvlSeen?: number; ptsSeen?: number;
}

const later = (x: Edited, y: Edited): Edited => !x ? y : !y ? x : (x.at ?? 0) >= (y.at ?? 0) ? x : y;
const max = (a?: number, b?: number): number => Math.max(a || 0, b || 0);

function mergeMissions(a: Dict<string> = {}, b: Dict<string> = {}): Dict<string> {
  const out = { ...b };
  for (const [k, v] of Object.entries(a)) if ((v || "").length > (out[k] || "").length) out[k] = v;
  return out;
}
const srsWins = (x: Srs, y: Srs): boolean =>
  x.at && y.at ? x.at > y.at : x.box > y.box || (x.box === y.box && x.due > y.due);
function mergeSrs(a: Dict<Srs> = {}, b: Dict<Srs> = {}): Dict<Srs> {
  const out = { ...b };
  for (const [k, x] of Object.entries(a)) { const y = out[k]; if (!y || srsWins(x, y)) out[k] = x; }
  return out;
}
function mergeGram(a: Dict<Gram> = {}, b: Dict<Gram> = {}): Dict<Gram> {
  const out = { ...b };
  for (const [unit, x] of Object.entries(a)) {
    const y = out[unit];
    if (!y) { out[unit] = x; continue; }
    const boxes = { ...y.b };
    for (const [i, n] of Object.entries(x.b ?? {})) boxes[i] = Math.max(n, boxes[i] || 0);
    out[unit] = { b: boxes, rounds: max(x.rounds, y.rounds), best: max(x.best, y.best) };
  }
  return out;
}
function mergeStreak(a: Streak = {}, b: Streak = {}): Streak {
  const la = a.last || "", lb = b.last || "";
  if (la !== lb) return la > lb ? a : b;
  return { last: a.last || b.last || null, count: max(a.count, b.count) };
}
function mergeDaily(a: Daily = {}, b: Daily = {}): Daily {
  if (a.date === b.date) return { date: a.date, xp: max(a.xp, b.xp) };
  return (a.date || "") > (b.date || "") ? a : b;
}
function mergeMistakes(a: Dict<Edited> = {}, b: Dict<Edited> = {}): Dict<Edited> {
  const out = { ...b };
  for (const [k, v] of Object.entries(a)) out[k] = later(v, out[k]);
  return out;
}

/** per type the later round wins; within one cycle what either device has seen stays seen */
function mergePrac(a: Dict<Prac> = {}, b: Dict<Prac> = {}): Dict<Prac> {
  const out = { ...b };
  for (const [k, x] of Object.entries(a)) {
    const y = out[k];
    if (!y) { out[k] = x; continue; }
    const win = later(x, y) as Prac, other = win === x ? y : x;
    out[k] = (win.n || 0) === (other.n || 0) ? { ...win, s: [...new Set([...(win.s || []), ...(other.s || [])])] } : win;
  }
  return out;
}

/** fields that exist only once something wrote them */
function mergeExtras(a: ProgressState, b: ProgressState, m: ProgressState): void {
  if (a.own || b.own) m.own = { ...b.own, ...a.own };
  if (a.read || b.read) m.read = { ...a.read, ...b.read };
  if (a.lab || b.lab) m.lab = mergeLabs(a.lab, b.lab);
  if (a.prac || b.prac) m.prac = mergePrac(a.prac, b.prac);
}

/** goal, voice speed and sounds: the device that changed them last wins. Saved before `setAt` existed: the first copy wins,
 *  but the goal every new device starts with never replaces a chosen one */
function mergeSettings(a: ProgressState, b: ProgressState): ProgressState {
  const [x, y] = max(a.setAt) >= max(b.setAt) ? [a, b] : [b, a];
  const chosen = x.setAt || x.goal !== NEW_GOAL;
  return { goal: chosen ? x.goal || y.goal : y.goal || x.goal, sound: x.sound !== undefined ? x.sound : y.sound, speed: x.speed || y.speed };
}

export function mergeState(a: ProgressState, b: ProgressState): ProgressState {
  const m: ProgressState = { ...b, ...mergeSettings(a, b),
    xp: max(a.xp, b.xp), done: { ...a.done, ...b.done }, missions: mergeMissions(a.missions, b.missions),
    srs: mergeSrs(a.srs, b.srs), gram: mergeGram(a.gram, b.gram), streak: mergeStreak(a.streak, b.streak), daily: mergeDaily(a.daily, b.daily),
    profile: later(a.profile, b.profile), cur: later(a.cur, b.cur), mist: mergeMistakes(a.mist, b.mist), cel: { ...b.cel, ...a.cel } };
  for (const k of ["lvlSeen", "ptsSeen"] as const) if (a[k] != null || b[k] != null) m[k] = max(a[k], b[k]);
  if (a.setAt || b.setAt) m.setAt = max(a.setAt, b.setAt);
  if (a.goalHit || b.goalHit) m.goalHit = (a.goalHit || "") > (b.goalHit || "") ? a.goalHit : b.goalHit;
  mergeExtras(a, b, m);
  delete m.celQ;
  return m;
}
