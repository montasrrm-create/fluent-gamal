// fromLegacy on a REAL old lesson: data/ps.js (from the project root, where vitest runs) with a fake LESSONS array.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import kind from "./kind";
import { fromLegacy } from "./legacy";

const oldLessons = (file: string): Record<string, unknown>[] => {
  const ctx = { LESSONS: [] as Record<string, unknown>[] };
  runInNewContext(readFileSync(join(process.cwd(), "data", file), "utf8"), ctx);
  return ctx.LESSONS;
};

test("ps-01: the old sentences become valid {en} items", () => {
  const L = oldLessons("ps.js").find(l => l.id === "ps-01")!;
  const data = fromLegacy(L)!;
  expect(data.items[0]).toEqual({ en: "He's confident, but sometimes a bit arrogant." });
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
