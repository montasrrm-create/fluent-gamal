import type { Catalog, LessonCard } from "@schema/catalog";
import type { Lesson } from "@schema/lesson";
import { KINDS } from "@exercises/kinds.gen";
import { FIXTURES } from "@exercises/fixtures.gen";
import type { AnyKind } from "@exercises/_core/kind";
import { practiceCounts, practiceKinds } from "@exercises/_player/practice";
import { closeRound, practiceOf, practised, putPractice, readThrough } from "@services/progress/practice";
import { emptyState, type State } from "@services/progress/state";
import { countItems, rankLessons, seenCounts } from "./rank";
import { dealRound, takeTurns, type RoundPlan } from "./round";

const lesson = (id: string): Lesson => ({ id, track: id.slice(0, 2), lvl: "A2", title: `درس ${id}`, minutes: 5, words: [["a", "أ"], ["b", "ب"], ["c", "ج"], ["d", "د"]],
  steps: Object.entries(FIXTURES).map(([type, data]) => ({ type, data })) });
const card = (id: string, over: Partial<LessonCard> = {}): LessonCard => ({ id, track: id.slice(0, 2), lvl: "A2", title: "درس", minutes: 5, tier: "free", source: "built-in", counts: practiceCounts(lesson(id)), ...over });
const catalog: Catalog = { tracks: [{ id: "hp", name: "هاري" }, { id: "st", name: "شارك" }, { id: "sl", name: "شارع", explicit: true }], grammar: [], articles: [], labs: [],
  lessons: [card("st-b1", { lvl: "B1" }), card("st-01"), card("st-pro", { tier: "pro" }), card("sl-01"), card("st-done", { lvl: "B2" }), card("hp-01")] };
const chose = (interests: string[], more: object = {}): State => ({ ...emptyState(), profile: { interests, onb: 1, ...more }, done: { "st-done": true as const, "hp-01": true as const } });
const load = async (id: string) => lesson(id);
const known = new Set(catalog.lessons.map(l => l.id));
const gaps = KINDS.gaps as unknown as AnyKind, story = KINDS.story as unknown as AnyKind;
const cards = rankLessons({ state: chose(["st"]), catalog, plan: "free" });
const ids = (p: RoundPlan) => p.plays.map(x => x.id);

/** open a round the way the page does: deal it, keep what it says to keep */
async function open(s: State, kind: AnyKind, list = cards) {
  const { plan, save } = await dealRound({ kind, cards: list, load, known }, practiceOf(s, kind.type));
  return { plan, state: save ? putPractice(s, kind.type, save) : s };
}
const answer = (s: State, type: string, list: string[]) => list.reduce((st, id) => practised(st, type, { id, right: 1, points: 5 }, 10), s);

test("rounds take only chosen tracks: done first, then by level; never locked or explicit ones without the age", () => {
  expect(cards.map(l => l.id)).toEqual(["st-done", "st-01", "st-b1"]);
  expect(rankLessons({ state: chose(["st", "sl"]), catalog, plan: "free" }).map(l => l.id)).not.toContain("sl-01");
  expect(rankLessons({ state: chose(["st", "sl"], { adult: 1 }), catalog, plan: "pro" })).toHaveLength(5);
  expect(rankLessons({ state: chose([]), catalog, plan: "pro" })).toEqual([]);
});

test("the home page's numbers add up the learner's lessons, and how much of them was seen", () => {
  const x = { state: chose(["st"]), catalog, plan: "free" as const };
  expect(countItems(x, {})["gaps"]).toBe(3 * (card("st-01").counts?.["gaps"] ?? 0));
  expect(practiceKinds().every(k => (countItems(x, {})[k.type] ?? 0) > 0)).toBe(true);
  const state = { ...x.state, prac: { gaps: { s: ["st-01:0", "st-01:1", "hp-01:0", "st-01:999", "gone:0"] } } };
  expect(seenCounts({ ...x, state }, {})["gaps"]).toBe(2);
});

test("left at question 4, the same round opens at question 4 with the score", async () => {
  const one = await open(chose(["st"]), gaps);
  expect(one.plan.plays).toHaveLength(8);
  const again = await open(answer(one.state, "gaps", ids(one.plan).slice(0, 3)), gaps);
  expect(ids(again.plan)).toEqual(ids(one.plan));
  expect(again.plan).toMatchObject({ startAt: 3, right: 3, points: 15 });
});

test("the next round repeats nothing; when all was seen a new cycle starts and says so", async () => {
  let s = chose(["st"]);
  const total = countItems({ state: s, catalog, plan: "free" }, {})["gaps"] ?? 0, got: string[] = [];
  while (got.length < total) {
    const r = await open(s, gaps);
    expect(r.plan.restarted).toBe(false);
    got.push(...ids(r.plan));
    s = closeRound(answer(r.state, "gaps", ids(r.plan)), "gaps", 20);
  }
  expect(new Set(got).size).toBe(total);
  expect(got.every(id => id.startsWith("st-"))).toBe(true);
  const next = await open(s, gaps);
  expect(next.plan.restarted).toBe(true);
  expect(practiceOf(next.state, "gaps")).toMatchObject({ n: 1, s: [] });
});

test("offline: a lesson that will not load never restarts the cycle", async () => {
  const s = putPractice(chose(["st"]), "gaps", { s: ["st-done:0", "st-done:1", "st-done:2"], n: 0 });
  const only = async (id: string) => (id === "st-done" ? lesson(id) : null);
  const { plan, save } = await dealRound({ kind: gaps, cards, load: only, known }, practiceOf(s, "gaps"));
  expect(plan.restarted).toBe(false);
  expect(save).toMatchObject({ n: 0, s: ["st-done:0", "st-done:1", "st-done:2"] });
});

test("a saved round survives lessons that left the scope or disappeared", async () => {
  const one = await open(chose(["st"]), gaps), saved = answer(one.state, "gaps", ids(one.plan).slice(0, 2));
  const smaller = cards.filter(c => c.id !== "st-b1");
  const again = await open(saved, gaps, smaller);
  expect(ids(again.plan).every(id => !id.startsWith("st-b1"))).toBe(true);
  expect(again.plan.plays.length).toBeGreaterThan(0);
  expect((await open(saved, gaps, [])).plan.plays).toEqual([]);
});

test("a story is kept while being read, then its questions; next time the next unread story", async () => {
  const one = await open(chose(["st"]), story), id = one.plan.content?.id ?? "";
  expect((await open(one.state, story)).plan.content).toMatchObject({ id, read: false });
  const read = readThrough(one.state, "story", { id, points: 5 }, 10), mid = await open(read, story);
  expect(mid.plan.content).toMatchObject({ id, read: true });
  const next = await open(closeRound(read, "story", 20), story);
  expect(next.plan.content?.id).not.toBe(id);
});

test("a round takes from lessons in turn", () => { expect(takeTurns([[1, 2, 3], [4], []], 3)).toEqual([1, 4, 2]); });

test("a word is practised by choosing its meaning, and saved as a word", async () => {
  const r = await open(chose(["st"]), KINDS.words as unknown as AnyKind, [card("st-01")]);
  expect(r.plan.plays[0]?.kind.type).toBe("quiz");
  expect(r.plan.plays[0]?.mistakes?.[0]?.id).toMatch(/^w:/);
});

test("left at a story's second question, it opens at that question", async () => {
  const one = await open(chose(["st"]), story), id = one.plan.content?.id ?? "";
  const s = practised(readThrough(one.state, "story", { id, points: 5 }, 10), "story", { id: one.plan.plays[0]?.id ?? "", right: 1, points: 5 }, 11);
  expect((await open(s, story)).plan).toMatchObject({ startAt: 1, right: 1, content: { id, read: true } });
});
