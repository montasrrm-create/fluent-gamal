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

/** an account with no interests saved (practised before the welcome screen existed): take the tracks of the lessons it
 *  finished or is in the middle of. Nothing to go by = left empty, and the learner is asked to choose */
export function inferProfile(s: State, lessons: { id: string; track: string }[], now: number): State {
  if (profileOf(s).interests.length) return s;
  const current = s.cur?.["k"] === "l" ? s.cur["id"] : null;
  const tracks = [...new Set(lessons.filter(l => s.done[l.id] || l.id === current).map(l => l.track))];
  return tracks.length ? editProfile(s, { interests: tracks, onb: 1, inferred: 1 }, now) : s;
}
