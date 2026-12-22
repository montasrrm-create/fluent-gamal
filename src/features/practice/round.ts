// Builds one round: a few items from each lesson in turn (variety), items not seen on this page first.
import type { LessonCard } from "@schema/catalog";
import type { Lesson } from "@schema/lesson";
import { shuffle } from "@exercises/_core/random";
import type { AnyKind } from "@exercises/_core/kind";
import { contentOf, practiceItems, type PracticePlay } from "@exercises/_player/practice";

const ROUND = 8, FROM_LESSONS = 4, MOST_LESSONS = 12;

export interface RoundPlan { plays: PracticePlay[]; content?: { type: string; data: unknown; lesson: Lesson } | undefined }
export type LoadOne = (id: string) => Promise<Lesson | null>;

const seenKey = (p: PracticePlay) => `${p.lesson.id}:${p.kind.type}:${p.key}`;

/** one item from each group in turn */
export function takeTurns<T>(groups: T[][], n: number): T[] {
  const out: T[] = [], left = groups.map(g => [...g]);
  while (out.length < n && left.some(g => g.length)) {
    for (const g of left) { const x = g.shift(); if (x !== undefined && out.length < n) out.push(x); }
  }
  return out;
}

async function contentRound(kind: AnyKind, cards: LessonCard[], load: LoadOne, seen: Set<string>): Promise<RoundPlan> {
  const fresh = cards.filter(c => !seen.has(`${c.id}:${kind.type}`));
  for (const card of [...fresh, ...cards].slice(0, MOST_LESSONS)) {
    const lesson = await load(card.id), data = lesson && contentOf(lesson, kind.type);
    if (!lesson || !data) continue;
    seen.add(`${lesson.id}:${kind.type}`);
    return { content: { type: kind.type, data, lesson }, plays: kind.practice?.then ? practiceItems(lesson, kind.practice.then) : [] };
  }
  return { plays: [] };
}

export async function buildRound(kind: AnyKind, cards: LessonCard[], load: LoadOne, seen: Set<string>): Promise<RoundPlan> {
  const having = cards.filter(c => !c.counts || c.counts[kind.type]);
  if (kind.role === "content") return contentRound(kind, having, load, seen);
  const groups: PracticePlay[][] = [], old: PracticePlay[][] = [];
  for (let i = 0; i < Math.min(having.length, MOST_LESSONS); i += FROM_LESSONS) {
    const lessons = await Promise.all(having.slice(i, i + FROM_LESSONS).map(c => load(c.id)));
    for (const l of lessons) {
      const items = l ? shuffle(practiceItems(l, kind.type)) : [];
      groups.push(items.filter(p => !seen.has(seenKey(p))));
      old.push(items.filter(p => seen.has(seenKey(p))));
    }
    if (groups.reduce((n, g) => n + g.length, 0) >= ROUND) break;
  }
  const fresh = takeTurns(groups, ROUND), plays = [...fresh, ...takeTurns(old, ROUND - fresh.length)];
  plays.forEach(p => seen.add(seenKey(p)));
  return { plays: shuffle(plays) };
}
