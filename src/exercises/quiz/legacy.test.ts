// Every built-in lesson converts to valid step data.
import { builtinLessons } from "../_core/builtin.fixture";
import kind from "./kind";
import { fromLegacy } from "./legacy";

test("every old lesson with a quiz converts to valid step data", () => {
  const lessons = builtinLessons().filter(L => Array.isArray(L.quiz));
  expect(lessons.length).toBeGreaterThan(0);
  for (const L of lessons) {
    const data = fromLegacy(L);
    const r = kind.schema.safeParse(data);
    expect(r.success ? [] : [L.id, r.error.issues]).toEqual([]);
    expect(data?.items.length).toBe((L.quiz as unknown[]).length);
  }
});

test("a real opinion question (-1) becomes answer null, and the explanation is kept", () => {
  const L = builtinLessons().find(l => (l.quiz as unknown[][] | undefined)?.some(q => q[2] === -1))!;
  const opinion = fromLegacy(L)!.items.find(i => i.answer === null)!;
  expect(opinion.options.length).toBeGreaterThan(1);
  expect(opinion.why).toBeTruthy();
});

test("index and why map; no quiz → undefined", () => {
  expect(fromLegacy({ quiz: [["Q?", ["a", "b"], 1]] })).toEqual({ items: [{ q: "Q?", options: ["a", "b"], answer: 1 }] });
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ quiz: [] })).toBeUndefined();
});
