// fromLegacy on a REAL old lesson: data/hp.js (path from the site root, where vitest runs) with a fake LESSONS array.
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import kind from "./kind";
import { fromLegacy } from "./legacy";

const oldLessons = (file: string): Record<string, unknown>[] => {
  const ctx = { LESSONS: [] as Record<string, unknown>[] };
  runInNewContext(readFileSync(`data/${file}`, "utf8"), ctx);
  return ctx.LESSONS;
};

test("hp-01: [english, arabic, example] pairs become valid {en, ar} items", () => {
  const L = oldLessons("hp.js").find(l => l.id === "hp-01")!;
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
