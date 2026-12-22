import { emptyState, parseState } from "./state";

test("nothing saved / not an object → the old app's defaults", () => {
  for (const raw of [null, undefined, "x", 3, [1, 2]]) expect(parseState(raw)).toEqual(emptyState());
});

test("a real old save survives a round trip, unknown fields included", () => {
  const saved = {
    xp: 340, goal: 30, done: { "a-1": { date: "2026-12-01", xp: 40 } }, streak: { last: "2026-12-10", count: 3 },
    daily: { date: "2026-12-10", xp: 20 }, srs: { cat: { ar: "قطة", ex: "", box: 1, due: "2026-12-12" } },
    missions: { m: "ab" }, mist: { "L:a-1:q:0": { t: "mcq", q: "I ___ tea", opts: ["drink", "eat"], a: "drink", ok: 0, at: 5 } },
    cel: { first: "2026-12-01" }, profile: { interests: ["a"], level: "A2", onb: 1, at: 9 }, cur: { k: "l", id: "a-2", step: 2, at: 9 },
    gram: { u1: { b: { "0": 3 }, rounds: 1, best: 3 } }, sound: false, speed: "calm", lvlSeen: 2, ptsSeen: 1, goalHit: "2026-12-10",
    futureField: { x: [1, 2] },
  };
  const s = parseState(JSON.parse(JSON.stringify(saved)));
  expect(JSON.parse(JSON.stringify(s))).toEqual(saved);
});

test("broken fields fall back one by one, never wiping the rest", () => {
  const s = parseState({
    xp: "lots", done: { "a-1": { date: "2026-12-01", xp: 10 }, "a-2": true, bad: 5 }, streak: null, daily: { date: 7, xp: 3 },
    srs: "oops", mist: { ok: { at: 1 }, broken: "x" }, goal: 20, cur: null,
  });
  expect(s.xp).toBe(0);
  expect(s.goal).toBe(20);
  expect(s.done).toEqual({ "a-1": { date: "2026-12-01", xp: 10 }, "a-2": true });
  expect(s.streak).toEqual({ last: null, count: 0 });
  expect(s.daily).toEqual({ date: null, xp: 3 });
  expect(s.srs).toEqual({});
  expect(s.mist).toEqual({ ok: { at: 1 } });
  expect(s.cur).toBeNull();
});
