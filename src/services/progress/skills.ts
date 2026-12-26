// Bit Skills (docs/decisions/0010): every track is one small real-world skill, plus «English Grammar» (every grammar unit).
// A skill is earned when everything of it the learner's plan opens is done (at least MIN_ITEMS things); once earned, its
// date is kept in cel["skill-<id>"] and it stays earned even when new content is added to the track later. Pure.
import type { Catalog, Track } from "@schema/catalog";
import { isLocked, type Plan } from "../content/plan";
import { unitStarted } from "./gram";
import type { State } from "./state";

export const GRAMMAR_SKILL = "grammar";
/** a track with fewer open things than this is not a skill on this plan (one article is not a skill for a CV) */
export const MIN_ITEMS = 2;

export interface BitSkill {
  id: string;
  /** in English: shown as it is in the profile and on the certificate */
  name: string;
  /** the track as learners know it (Arabic), and its icon and colour */
  track: string;
  icon: string | undefined;
  color: string | undefined;
  done: number;
  /** what the learner's plan opens */
  total: number;
  /** the things only Pro opens */
  locked: number;
  /** "YYYY-MM-DD" when earned, else null */
  earned: string | null;
}

interface Item { tier: string; done: boolean; date: string | undefined }

const ARABIC = /[\u0600-\u06FF]/;
const key = (id: string) => `skill-${id}`;
/** the skill's English name: the one written for it, else the track's name when that is English */
export const skillName = (t: Track): string => t.skill ?? (ARABIC.test(t.name) ? `${t.id.toUpperCase()} English` : t.name);

function trackItems(s: State, c: Catalog, track: string): Item[] {
  const of = <T extends { track: string }>(list: T[]) => list.filter(x => x.track === track);
  const lessonDate = (id: string) => { const d = s.done[id]; return d && d !== true ? d.date : undefined; };
  return [
    ...of(c.lessons).map(l => ({ tier: l.tier, done: Boolean(s.done[l.id]), date: lessonDate(l.id) })),
    ...of(c.articles).map(a => ({ tier: a.tier, done: Boolean(s.read?.[a.id]), date: s.read?.[a.id] })),
    ...of(c.labs).map(l => ({ tier: l.tier, done: Boolean(s.lab?.[l.id]?.done), date: s.lab?.[l.id]?.done })),
    ...of(c.grammar).map(u => ({ tier: u.tier, done: unitStarted(s, u.id), date: undefined })),
  ];
}

type Look = Pick<BitSkill, "id" | "name" | "track" | "icon" | "color">;
function skillFrom(s: State, plan: Plan, look: Look, items: Item[]): BitSkill {
  const open = items.filter(i => !isLocked(i, plan)), done = open.filter(i => i.done);
  const complete = open.length >= MIN_ITEMS && done.length === open.length;
  const last = done.map(i => i.date).filter((d): d is string => !!d).sort().at(-1);
  return { ...look, done: done.length, total: open.length, locked: items.length - open.length,
    earned: s.cel[key(look.id)] ?? (complete ? last ?? null : null) };
}

/** every skill of the catalog: the earned ones first (newest first), then the started ones (closest to done first), then the rest */
export function bitSkills(s: State, c: Catalog, plan: Plan): BitSkill[] {
  const tracks = c.tracks.map(t => skillFrom(s, plan, { id: t.id, name: skillName(t), track: t.name, icon: t.icon, color: t.color }, trackItems(s, c, t.id)));
  const grammar = skillFrom(s, plan, { id: GRAMMAR_SKILL, name: "English Grammar", track: "قواعد الإنجليزي", icon: "languages", color: undefined },
    c.grammar.map(u => ({ tier: u.tier, done: unitStarted(s, u.id), date: undefined })));
  const all = [...tracks, grammar].filter(k => k.total + k.locked > 0);
  const rank = (k: BitSkill) => (k.earned ? 0 : k.done > 0 ? 1 : 2);
  return all.sort((a, b) => rank(a) - rank(b) || (a.earned && b.earned ? b.earned.localeCompare(a.earned) : 0) || b.done / (b.total || 1) - a.done / (a.total || 1));
}

const isComplete = (k: BitSkill) => k.total >= MIN_ITEMS && k.done === k.total;

/** keeps the date of every skill that is complete now, so it stays earned when its track grows; same state when nothing changes */
export function recordSkills(s: State, skills: BitSkill[], today: string): State {
  const fresh = skills.filter(k => isComplete(k) && !s.cel[key(k.id)]);
  if (!fresh.length) return s;
  return { ...s, cel: { ...s.cel, ...Object.fromEntries(fresh.map(k => [key(k.id), k.earned ?? today])) } };
}

export const earnedSkills = (skills: BitSkill[]): BitSkill[] => skills.filter(k => k.earned);
