// Every built-in lesson converts to valid step data.
import { builtinLessons } from "../_core/builtin.fixture";
import kind from "./kind";
import { fromLegacy } from "./legacy";

test("ps-01: the old sentences become valid items, each with its why", () => {
  const L = builtinLessons().find(l => l.id === "ps-01")!;
  const data = fromLegacy(L)!;
  expect(data.items[0]?.en).toBe("He's confident, but sometimes a bit arrogant.");
  expect(data.items.every(i => i.why)).toBe(true);
  expect(data.items).toHaveLength((L.shadow as unknown[]).length);
  expect(kind.schema.safeParse(data).success).toBe(true);
});

test("no shadow field, empty list or junk → undefined", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ shadow: [] })).toBeUndefined();
  expect(fromLegacy({ shadow: [1, null, "  "] })).toBeUndefined();
});

test("trims, skips junk and repeats", () => {
  expect(fromLegacy({ shadow: [" Hi there. ", 5, "hi there.", "Bye."] }))
    .toEqual({ items: [{ en: "Hi there." }, { en: "Bye." }] });
});
