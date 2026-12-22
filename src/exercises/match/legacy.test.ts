// fromLegacy on EVERY old lesson: data/*.js (paths from the site root, where vitest runs) run in one vm context.
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import kind from "./kind";
import { fromLegacy } from "./legacy";

const FILES = ["tracks", "hp", "st", "br", "ps", "ai", "cm", "s2"];
const allOldLessons = (): Record<string, unknown>[] => {
  const ctx: { __?: Record<string, unknown>[] } = {};
  runInNewContext(FILES.map(f => readFileSync(`data/${f}.js`, "utf8")).join("\n;\n") + "\n;globalThis.__ = LESSONS;", ctx);
  return ctx.__ ?? [];
};

test("every old lesson with words converts to a valid board", () => {
  const lessons = allOldLessons().filter(L => Array.isArray(L.words));
  expect(lessons.length).toBeGreaterThan(30);
  for (const L of lessons) {
    const data = fromLegacy(L);
    const r = kind.schema.safeParse(data);
    expect(r.success ? [] : [L.id, r.error.issues]).toEqual([]);
    expect(data!.pairs.length).toBe(Math.min(6, (L.words as unknown[]).length));
  }
});

test("hp-01: the first pair is the first word with its meaning (example dropped)", () => {
  const L = allOldLessons().find(l => l.id === "hp-01")!;
  expect(fromLegacy(L)!.pairs[0]).toEqual(["give up", "يستسلم / يبطّل"]);
});

test("no words, too few usable pairs, or junk → undefined; repeats and malformed pairs skipped", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ words: [["a", "أ"], ["b", "ب"], ["c", "ج"]] })).toBeUndefined();
  expect(fromLegacy({ words: [[" brave ", "شجاع "], "bad", ["x"], ["Brave", "جريء"], ["bold", "شجاع"], ["a", "أ"], ["b", "ب"], ["c", "ج"]] }))
    .toEqual({ pairs: [["brave", "شجاع"], ["a", "أ"], ["b", "ب"], ["c", "ج"]] });
});
