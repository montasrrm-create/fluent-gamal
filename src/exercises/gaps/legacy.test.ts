// Every built-in lesson converts to valid step data.
import { builtinLessons } from "../_core/builtin.fixture";
import kind from "./kind";
import { fromLegacy } from "./legacy";

test("every old lesson with gaps converts to valid step data, keeping every sentence", () => {
  const lessons = builtinLessons().filter(L => Array.isArray(L.gaps));
  expect(lessons.length).toBeGreaterThan(30);
  for (const L of lessons) {
    const data = fromLegacy(L);
    const r = kind.schema.safeParse(data);
    expect(r.success ? [] : [L.id, r.error.issues]).toEqual([]);
    expect(data!.items).toHaveLength((L.gaps as unknown[]).length);
  }
});

test("hp-01: the first sentence, and its choices are the step's answers", () => {
  const L = builtinLessons().find(l => l.id === "hp-01")!;
  const data = fromLegacy(L)!;
  expect(data.items[0]!.text).toContain("___");
  expect(data.items[0]!.answer).toBe((L.gaps as string[][])[0]![1]);
  const item = kind.items!(data)[0]!;
  expect(item.choices).toContain(item.answer);
  expect(item.choices.length).toBeGreaterThan(1);
});

test("no gaps, malformed or too few sentences, or one single answer → undefined; junk skipped, text trimmed", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ gaps: [["I ___ it", "do"], ["no gap here", "x"], ["two ___ ___", "y"]] })).toBeUndefined();
  expect(fromLegacy({ gaps: [["A ___", "x"], ["B ___", "x"], ["C ___", "x"]] })).toBeUndefined();
  expect(fromLegacy({ gaps: [[" I  ___ it. ", " do "], ["She ___.", "runs"], "bad", ["We ___ here", "live"], ["x ___", "a_b"]] }))
    .toEqual({ items: [{ text: "I ___ it.", answer: "do" }, { text: "She ___.", answer: "runs" }, { text: "We ___ here", answer: "live" }] });
});
