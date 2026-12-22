// Every built-in lesson converts to valid step data.
import { builtinLessons } from "../_core/builtin.fixture";
import kind from "./kind";
import { fromLegacy } from "./legacy";

test("hp-01: [english, arabic, example] pairs become valid {en, ar} items", () => {
  const L = builtinLessons().find(l => l.id === "hp-01")!;
  const data = fromLegacy(L)!;
  expect(data.items[0]).toMatchObject({ en: "give up", ar: "يستسلم / يبطّل" });
  expect(data.items).toHaveLength((L.words as unknown[]).length);
  expect(kind.schema.safeParse(data).success).toBe(true);
});

test("no words field, empty list or junk → undefined", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ words: [] })).toBeUndefined();
  expect(fromLegacy({ words: [["only english"], [1, 2]] })).toBeUndefined();
});

test("trims and skips malformed pairs", () => {
  expect(fromLegacy({ words: [[" brave ", "شجاع "], "bad", ["x"]] })).toEqual({ items: [{ en: "brave", ar: "شجاع" }] });
});
