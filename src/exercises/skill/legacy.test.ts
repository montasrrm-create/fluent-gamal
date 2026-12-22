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
const withSkill = oldLessons().filter(l => l.skill !== undefined);

test("every old lesson with a skill converts to valid data", () => {
  expect(withSkill.length).toBeGreaterThan(20);
  const bad = withSkill.flatMap(l => {
    const r = kind.schema.safeParse(fromLegacy(l));
    return r.success ? [] : r.error.issues.map(i => `${String(l.id)}: ${i.path.join(".")} ${i.message}`);
  });
  expect(bad).toEqual([]);
});

test("hp-01 converts to the fixture", () => {
  const hp01 = withSkill.find(l => l.id === "hp-01")!;
  expect(fromLegacy(hp01)).toEqual(fixture);
});

test("a lesson without a skill gives undefined; malformed terms are dropped", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ skill: { title: "T" } })).toBeUndefined();
  expect(fromLegacy({ skill: { name: " مهارة ", title: "عنوان", html: "<p>شرح</p>", terms: [["a"], 3, ["deal", " صفقة "]] } }))
    .toEqual({ name: "مهارة", title: "عنوان", html: "<p>شرح</p>", terms: [["deal", "صفقة"]] });
});
