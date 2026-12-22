// Deals one round: the one left in the middle, or a new one of items not seen this cycle, a few from each lesson in
// turn. When everything in scope was seen, a new cycle starts. Pure apart from loading: the page saves `save`.
import type { LessonCard } from "@schema/catalog";
import type { Lesson } from "@schema/lesson";
import { shuffle } from "@exercises/_core/random";
import type { AnyKind } from "@exercises/_core/kind";
import { contentOf, practiceItems, type PracticePlay } from "@exercises/_player/practice";
import type { PracEntry } from "@services/progress/state";

export const ROUND = 8, BATCH = 4;

export type Dealt = PracticePlay & { id: string };
export interface RoundPlan {
  plays: Dealt[];
  content?: { type: string; data: unknown; id: string; read: boolean } | undefined;
  startAt: number;
  right: number;
  points: number;
  /** everything had been seen: this round starts over */
  restarted: boolean;
}
export interface Deal { plan: RoundPlan; save?: PracEntry | undefined }
export type LoadOne = (id: string) => Promise<Lesson | null>;
/** `cards`: the lessons in scope, best first; `known`: every lesson id that exists, to forget the ones that are gone */
export interface Source { kind: AnyKind; cards: LessonCard[]; load: LoadOne; known: Set<string> }

const lessonOf = (id: string): string => id.slice(0, id.lastIndexOf(":"));
const itemsOf = (lesson: Lesson, type: string): Dealt[] => practiceItems(lesson, type).map((p, i) => ({ ...p, id: `${lesson.id}:${i}` }));
const EMPTY: RoundPlan = { plays: [], startAt: 0, right: 0, points: 0, restarted: false };

/** one item from each group in turn */
export function takeTurns<T>(groups: T[][], n: number): T[] {
  const out: T[] = [], left = groups.map(g => [...g]);
  while (out.length < n && left.some(g => g.length)) {
    for (const g of left) { const x = g.shift(); if (x !== undefined && out.length < n) out.push(x); }
  }
  return out;
}

/** the story or passage of one lesson, with its questions */
async function contentPlan(kind: AnyKind, id: string, load: LoadOne): Promise<RoundPlan | null> {
  const lesson = await load(id), data = lesson && contentOf(lesson, kind.type);
  if (!lesson || !data) return null;
  const then = kind.practice?.then;
  return { ...EMPTY, content: { type: kind.type, data, id: `${lesson.id}:0`, read: false }, plays: then ? itemsOf(lesson, then) : [] };
}

type Score = { right: number; points: number };

async function resumeContent(kind: AnyKind, load: LoadOne, saved: PracEntry, score: Score): Promise<RoundPlan | null> {
  const plan = await contentPlan(kind, saved.c ?? "", load);
  if (!plan?.content) return null;
  const startAt = saved.i ?? 0, read = Boolean(saved.rd);
  return read && startAt >= plan.plays.length ? null : { ...plan, ...score, startAt, content: { ...plan.content, read } };
}

/** the round saved in the middle; items whose lesson left the scope or changed are dropped quietly */
async function resume({ kind, cards, load }: Source, saved: PracEntry): Promise<RoundPlan | null> {
  const score = { right: saved.r ?? 0, points: saved.p ?? 0 }, inScope = (id: string) => cards.some(c => c.id === id);
  if (saved.c) return inScope(saved.c) ? resumeContent(kind, load, saved, score) : null;
  const q = saved.q ?? [], wanted = [...new Set(q.map(lessonOf))].filter(inScope);
  const lessons = await Promise.all(wanted.map(load));
  const byId = new Map(lessons.flatMap(l => (l ? itemsOf(l, kind.type) : [])).map(p => [p.id, p]));
  const plays = q.flatMap(id => byId.get(id) ?? []), startAt = q.slice(0, saved.i ?? 0).filter(id => byId.has(id)).length;
  return startAt < plays.length ? { ...EMPTY, ...score, plays, startAt } : null;
}

/** unseen items per lesson, loading only as far as needed; `missed` = a lesson would not load */
async function unseen(type: string, cards: LessonCard[], load: LoadOne, seen: Set<string>) {
  const left = cards.filter(c => !c.counts || (c.counts[type] ?? 0) > [...seen].filter(id => lessonOf(id) === c.id).length);
  const groups: Dealt[][] = [];
  let missed = false;
  for (let i = 0; i < left.length && groups.reduce((n, g) => n + g.length, 0) < ROUND; i += BATCH) {
    for (const l of await Promise.all(left.slice(i, i + BATCH).map(c => load(c.id)))) {
      if (l) groups.push(shuffle(itemsOf(l, type)).filter(p => !seen.has(p.id))); else missed = true;
    }
  }
  return { groups, missed };
}

async function itemDeal(kind: AnyKind, cards: LessonCard[], load: LoadOne, seen: Set<string>): Promise<{ plan: RoundPlan | null; missed: boolean }> {
  const { groups, missed } = await unseen(kind.type, cards, load, seen), plays = shuffle(takeTurns(groups, ROUND));
  return { plan: plays.length ? { ...EMPTY, plays } : null, missed };
}

async function contentDeal(kind: AnyKind, cards: LessonCard[], load: LoadOne, seen: Set<string>): Promise<{ plan: RoundPlan | null; missed: boolean }> {
  let missed = false;
  for (const card of cards.filter(c => !seen.has(`${c.id}:0`))) {
    const plan = await contentPlan(kind, card.id, load);
    if (plan) return { plan, missed };
    missed = true;
  }
  return { plan: null, missed };
}

/** what a new round writes down: its items, or the lesson of its story */
function entryOf(plan: RoundPlan, seen: string[], n: number, at: number): PracEntry {
  const round = plan.content ? { c: lessonOf(plan.content.id) } : { q: plan.plays.map(p => p.id) };
  return { ...round, s: seen, n, i: 0, r: 0, p: 0, at };
}

export async function dealRound(from: Source, saved: PracEntry): Promise<Deal> {
  const old = saved.q || saved.c ? await resume(from, saved) : null;
  if (old) return { plan: old };
  const { kind, cards, load, known } = from;
  const having = cards.filter(c => !c.counts || c.counts[kind.type]);
  const deal = kind.role === "content" ? contentDeal : itemDeal;
  const kept = (saved.s ?? []).filter(id => known.has(lessonOf(id)));
  // an untouched round keeps the old stamp, so it never beats answers given on another device
  const at = saved.at ?? 1, n = saved.n ?? 0, first = await deal(kind, having, load, new Set(kept));
  if (first.plan) return { plan: first.plan, save: entryOf(first.plan, kept, n, at) };
  // nothing new: start over, unless some lesson simply did not load (offline): then repeat without forgetting
  const outside = kept.filter(id => !having.some(c => c.id === lessonOf(id))), again = await deal(kind, having, load, new Set(outside));
  if (!again.plan) return { plan: EMPTY };
  if (first.missed) return { plan: again.plan, save: entryOf(again.plan, kept, n, at) };
  return { plan: { ...again.plan, restarted: true }, save: entryOf(again.plan, outside, n + 1, at) };
}
