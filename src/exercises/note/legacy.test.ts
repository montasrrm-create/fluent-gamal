import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createContext, runInContext } from "node:vm";
import kind from "./kind";
import { fixture } from "./fixture";
import { fromLegacy } from "./legacy";

// the real old lessons: data/*.js are scripts that push into one LESSONS list (tests run from the project root)
const FILES = ["tracks", "hp", "st", "br", "ps", "ai", "cm", "s2"];
function oldLessons(): Record<string, unknown>[] {
  const src = FILES.map(f => readFileSync(resolve("data", `${f}.js`), "utf8")).join("\n") + "\nglobalThis.__ = LESSONS;";
  const ctx = createContext({}) as { __?: Record<string, unknown>[] };
  runInContext(src, ctx);
  return ctx.__ ?? [];
}
const withNote = oldLessons().filter(l => l.note !== undefined);

test("every old lesson with a note converts to valid data", () => {
  expect(withNote.length).toBeGreaterThan(20);
  const bad = withNote.flatMap(l => {
    const r = kind.schema.safeParse(fromLegacy(l));
    return r.success ? [] : r.error.issues.map(i => `${String(l.id)}: ${i.path.join(".")} ${i.message}`);
  });
  expect(bad).toEqual([]);
});

test("hp-03 converts to the fixture (ex becomes examples)", () => {
  const hp03 = withNote.find(l => l.id === "hp-03")!;
  expect(fromLegacy(hp03)).toEqual(fixture);
});

test("a lesson without a note gives undefined; empty examples are left out", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ note: { title: "T" } })).toBeUndefined();
  expect(fromLegacy({ note: { title: " عنوان ", html: "<p>شرح</p>", ex: ["", 3] } })).toEqual({ title: "عنوان", html: "<p>شرح</p>" });
});
