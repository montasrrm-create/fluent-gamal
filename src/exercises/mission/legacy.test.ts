// fromLegacy on REAL old lessons: data/*.js (path from the site root, where vitest runs), loaded the way the old
// site did (tracks.js first, then every track file into one shared LESSONS).
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import kind from "./kind";
import { fromLegacy } from "./legacy";
import { checkMission } from "./check";

const allOldLessons = (): Record<string, unknown>[] => {
  const ctx = createContext({});
  for (const f of ["tracks", "hp", "st", "br", "ps", "ai", "cm", "s2"]) runInContext(readFileSync(`data/${f}.js`, "utf8"), ctx);
  runInContext("globalThis.__ = LESSONS", ctx);
  return (ctx as { __: Record<string, unknown>[] }).__;
};

const lessons = allOldLessons();

test("hp-01: task, example and the lesson's English words", () => {
  const L = lessons.find(l => l.id === "hp-01")!;
  const data = fromLegacy(L)!;
  expect(data.task).toBe((L.mission as string[])[0]);
  expect(data.example).toBe((L.mission as string[])[1]);
  expect(data.words?.[0]).toBe("give up");
  expect(kind.schema.safeParse(data).success).toBe(true);
});

test("every old lesson with a mission converts to valid data", () => {
  const withMission = lessons.filter(l => Array.isArray(l.mission));
  expect(withMission.length).toBeGreaterThan(30);
  for (const L of withMission) {
    const r = kind.schema.safeParse(fromLegacy(L));
    expect(r.success ? [] : r.error.issues, String(L.id)).toEqual([]);
  }
});

test("each old lesson's own example sentences use its words", () => {
  for (const L of lessons.filter(l => Array.isArray(l.mission) && Array.isArray(l.words))) {
    const data = fromLegacy(L)!;
    const examples = (L.words as unknown[][]).map(w => w[2]).filter((e): e is string => typeof e === "string").join(". ");
    const r = checkMission(data, examples);
    if (r) expect(r.used.length, String(L.id)).toBeGreaterThan(0);
  }
});

test("no mission, empty task or junk → undefined", () => {
  expect(fromLegacy({ id: "x" })).toBeUndefined();
  expect(fromLegacy({ mission: [] })).toBeUndefined();
  expect(fromLegacy({ mission: ["  ", "hint"] })).toBeUndefined();
  expect(fromLegacy({ mission: "Write something" })).toBeUndefined();
});

test("trims, drops an empty example and keeps unique English words only", () => {
  expect(fromLegacy({ mission: [" Write. ", " "], words: [[" brave ", "شجاع"], ["brave", "x"], "bad", [1]] }))
    .toEqual({ task: "Write.", words: ["brave"] });
  expect(fromLegacy({ mission: ["Write."] })).toEqual({ task: "Write." });
});
