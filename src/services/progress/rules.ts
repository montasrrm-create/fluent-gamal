// Pure progress updates, over the saved progress.
// Each takes the state and returns a NEW one (never edits its input). Time comes in from the caller
// (`today` as "YYYY-MM-DD" in the learner's local time, `at` in ms): nothing here reads the clock.
import type { MistEntry, State } from "./state";

/** bonus for finishing a lesson the first time */
export const FIRST_DONE_BONUS = 25;
/** for finishing an article the first time */
export const ARTICLE_POINTS = 10;
/** right answers in review before a mistake is cleared */
export const MIST_OK = 2;
/** cleared mistakes are only kept so a merge with an older copy does not bring them back */
export const GONE_KEEP_MS = 60 * 864e5;

const pad = (n: number) => String(n).padStart(2, "0");

/** "YYYY-MM-DD" of a moment in the learner's local time zone */
export function localDate(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** the calendar day before "YYYY-MM-DD" */
export function dayBefore(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  const t = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, (d ?? 1) - 1));
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}-${pad(t.getUTCDate())}`;
}

/** points: total, today's (resets on a new day) and the streak (+1 if yesterday was practised, else back to 1) */
export function addXP(s: State, n: number, today: string): State {
  const daily = s.daily.date === today ? s.daily : { date: today, xp: 0 };
  const streak = s.streak.last === today ? s.streak
    : { last: today, count: s.streak.last === dayBefore(today) ? s.streak.count + 1 : 1 };
  return { ...s, xp: s.xp + n, daily: { ...daily, xp: daily.xp + n }, streak };
}

/** lesson finished: first time gives the bonus; done[id] = {date, xp earned in the lesson}; the resume point is cleared */
export function markLessonDone(s: State, id: string, lessonXP: number, today: string): State {
  const first = !s.done[id];
  const next = first ? addXP(s, FIRST_DONE_BONUS, today) : s;
  const xp = lessonXP + (first ? FIRST_DONE_BONUS : 0);
  const cur = next.cur && next.cur["id"] === id ? null : next.cur;
  return { ...next, done: { ...next.done, [id]: { date: today, xp } }, cur };
}

/** article finished: points and the day's streak the first time; reading it again changes nothing */
export const markArticleRead = (s: State, id: string, today: string): State =>
  (s.read?.[id] ? s : { ...addXP(s, ARTICLE_POINTS, today), read: { ...s.read, [id]: today } });

/** what a mistake needs to be asked again in review: {t:"mcq", q, opts, a, ...} or {t:"order", en, ar} … */
export type MistakePayload = Record<string, unknown>;

/** a wrong answer: comes back in review («غلطاتك») until it is right MIST_OK times */
export function recordMistake(s: State, key: string, payload: MistakePayload | null | undefined, at: number): State {
  if (!key || !payload) return s;
  return { ...s, mist: { ...s.mist, [key]: { ...payload, ok: 0, at } } };
}

/** «مش عارف» / revealed / skipped: the same list, marked skip:1 («سبتها لبعدين») */
export function saveForLater(s: State, key: string, payload: MistakePayload | null | undefined, at: number): State {
  return payload ? recordMistake(s, key, { ...payload, skip: 1 }, at) : s;
}

/** cleared: kept as {gone:1, at} so merging an older copy cannot bring it back */
export function clearMistake(s: State, key: string, at: number): State {
  if (!key) return s;
  return { ...s, mist: { ...s.mist, [key]: { gone: 1, at } } };
}

/** an answer in review: right → one step closer (MIST_OK rights = cleared); wrong → back to 0 */
export function answerMistake(s: State, key: string, right: boolean, at: number): State {
  const m = s.mist[key];
  if (!m || m.gone) return s;
  if (right && (m.ok || 0) + 1 >= MIST_OK) return clearMistake(s, key, at);
  const entry: MistEntry = { ...m, ok: right ? (m.ok || 0) + 1 : 0, at };
  return { ...s, mist: { ...s.mist, [key]: entry } };
}

/** forget cleared mistakes older than GONE_KEEP_MS (the old app does it on every page load) */
export function pruneGone(s: State, now: number): State {
  const old = now - GONE_KEEP_MS;
  const keep = Object.entries(s.mist).filter(([, v]) => !(v.gone && v.at !== undefined && v.at < old));
  return keep.length === Object.keys(s.mist).length ? s : { ...s, mist: Object.fromEntries(keep) };
}

/** a finished lesson's words join word review (S.srs), due today; words already there keep their box and history */
export function addWords(s: State, words: readonly (readonly [string, string, string?])[], today: string): State {
  const fresh = words.filter(([en]) => !s.srs[en]);
  if (!fresh.length) return s;
  const srs = { ...s.srs };
  for (const [en, ar, ex] of fresh) srs[en] = { ar, ex: ex ?? "", box: 0, due: today };
  return { ...s, srs };
}
