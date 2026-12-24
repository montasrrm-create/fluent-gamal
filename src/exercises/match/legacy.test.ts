// Every built-in lesson converts to valid step data.
import { builtinLessons } from "../_core/builtin.fixture";
import kind from "./kind";
import { fromLegacy } from "./legacy";

test("every old lesson with words converts to a valid board", () => {
  const lessons = builtinLessons().filter(L => Array.isArray(L.words));
  expect(lessons.length).toBeGreaterThan(30);
  for (const L of lessons) {
    const data = fromLegacy(L);
    const r = kind.schema.safeParse(data);
    expect(r.success ? [] : [L.id, r.error.issues]).toEqual([]);
    expect(data!.pairs.length).toBe(Math.min(6, (L.words as unknown[]).length));
  }
});

test("hp-01: the first pair is the first word with its meaning (example dropped)", () => {
  const L = builtinLessons().find(l => l.id === "hp-01")!;
  expect(fromLegacy(L)!.pairs[0]!.slice(0, 2)).toEqual(["give up", "يستسلم / يبطّل"]);
});

test("no words, too few usable pairs, or junk → undefined; repeats and malformed pairs skipped", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ words: [["a", "أ"], ["b", "ب"], ["c", "ج"]] })).toBeUndefined();
  expect(fromLegacy({ words: [[" brave ", "شجاع "], "bad", ["x"], ["Brave", "جريء"], ["bold", "شجاع"], ["a", "أ"], ["b", "ب"], ["c", "ج"]] }))
    .toEqual({ pairs: [["brave", "شجاع"], ["a", "أ"], ["b", "ب"], ["c", "ج"]] });
});
