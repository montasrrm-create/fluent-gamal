import type { Catalog, LessonCard } from "@schema/catalog";
import type { Lesson } from "@schema/lesson";
import { KINDS } from "@exercises/kinds.gen";
import { FIXTURES } from "@exercises/fixtures.gen";
import type { AnyKind } from "@exercises/_core/kind";
import { practiceCounts, practiceKinds } from "@exercises/_player/practice";
import { emptyState } from "@services/progress/state";
import { countItems, rankLessons } from "./rank";
import { buildRound, takeTurns } from "./round";

const lesson = (id: string): Lesson => ({ id, track: id.slice(0, 2), lvl: "A2", title: `درس ${id}`, minutes: 5, words: [["a", "أ"], ["b", "ب"], ["c", "ج"], ["d", "د"]],
  steps: Object.entries(FIXTURES).map(([type, data]) => ({ type, data })) });
const card = (id: string, over: Partial<LessonCard> = {}): LessonCard => ({ id, track: id.slice(0, 2), lvl: "A2", title: "درس", minutes: 5, tier: "free", source: "built-in", counts: practiceCounts(lesson(id)), ...over });
const catalog: Catalog = { tracks: [{ id: "hp", name: "هاري" }, { id: "sl", name: "شارع", explicit: true }], grammar: [],
  lessons: [card("hp-b1", { lvl: "B1" }), card("hp-01"), card("hp-pro", { tier: "pro" }), card("sl-01"), card("hp-done", { lvl: "B2" })] };
const state = { ...emptyState(), done: { "hp-done": true as const } };

test("done lessons first, then the learner's level, then the next; never locked or explicit ones nobody chose", () => {
  expect(rankLessons({ state, catalog, plan: "free" }).map(l => l.id)).toEqual(["hp-done", "hp-01", "hp-b1"]);
  const adult = { ...state, profile: { adult: 1, interests: ["sl", "hp"] } };
  expect(rankLessons({ state: adult, catalog, plan: "pro" })).toHaveLength(5);
});

test("the home page's numbers add up every open lesson", () => {
  const n = countItems({ state, catalog, plan: "free" }, {});
  expect(n["gaps"]).toBe(3 * (card("hp-01").counts?.["gaps"] ?? 0));
  expect(practiceKinds().map(k => k.type).every(t => (n[t] ?? 0) > 0)).toBe(true);
});

test("a round takes from lessons in turn, and the next round brings new items first", async () => {
  expect(takeTurns([[1, 2, 3], [4], []], 3)).toEqual([1, 4, 2]);
  const seen = new Set<string>(), load = async (id: string) => lesson(id), gaps = KINDS.gaps as unknown as AnyKind;
  const cards = rankLessons({ state, catalog, plan: "free" });
  const one = await buildRound(gaps, cards, load, seen), two = await buildRound(gaps, cards, load, seen);
  expect(one.plays).toHaveLength(8);
  const id = (p: { lesson: { id: string }; key: string }) => p.lesson.id + p.key;
  expect(two.plays.filter(p => !one.plays.some(q => id(q) === id(p)))).toHaveLength(1);   // 9 in all: the one left comes first
});

test("a word is practised by choosing its meaning, and saved as a word", async () => {
  const r = await buildRound(KINDS.words as unknown as AnyKind, [card("hp-01")], async id => lesson(id), new Set());
  expect(r.plays[0]?.kind.type).toBe("quiz");
  expect(r.plays[0]?.mistakes?.[0]?.id).toMatch(/^w:/);
});

test("a story round is the story, then its questions", async () => {
  const r = await buildRound(KINDS.story as unknown as AnyKind, [card("hp-01")], async id => lesson(id), new Set());
  expect(r.content?.type).toBe("story");
  expect(r.plays.every(p => p.kind.type === "quiz")).toBe(true);
});
