// The learner's choices, kept in S.profile (synced; the last edit wins).
import { LEVELS, type Level } from "@schema/level";
import type { State } from "./state";

export interface Profile { level: Level | null; interests: string[]; onboarded: boolean; adult: boolean }

const isLevel = (v: unknown): v is Level => LEVELS.some(l => l === v);

export function profileOf(s: State): Profile {
  const p = s.profile ?? {}, i = p["interests"];
  return {
    level: isLevel(p["level"]) ? p["level"] : null,
    interests: Array.isArray(i) ? i.filter((x): x is string => typeof x === "string") : [],
    onboarded: Boolean(p["onb"]),
    adult: Boolean(p["adult"]),
  };
}

export const editProfile = (s: State, change: Record<string, unknown>, now: number): State =>
  ({ ...s, profile: { ...s.profile, ...change, at: now } });

/** someone who practised before the welcome screen existed skips it: interests = tracks they played, level = what they
 *  did most */
export function inferProfile(s: State, lessons: { id: string; track: string; lvl: Level }[], now: number): State {
  if (profileOf(s).onboarded) return s;
  const done = lessons.filter(l => s.done[l.id]);
  if (!done.length && s.xp <= 0) return s;
  const count = (lv: Level) => done.filter(l => l.lvl === lv).length;
  const level = done.length ? [...LEVELS].reverse().reduce((a, b) => (count(b) > count(a) ? b : a)) : "A2";
  return editProfile(s, { interests: [...new Set(done.map(l => l.track))], level, onb: 1, inferred: 1 }, now);
}
