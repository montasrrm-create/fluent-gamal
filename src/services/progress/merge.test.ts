import { mergeState, type Mergeable } from "./merge";
import { parseState } from "./state";
import { mergeState as serverMerge, type ProgressState } from "../../../server/modules/progress/merge";

// The server's merge. It is only called with two saved copies, so a missing side here means "the other side as it is".
const original = (a: unknown, b: unknown): unknown => a && b ? serverMerge(a as ProgressState, b as ProgressState) : a ?? b;

const clone = <T>(x: T): T => structuredClone(x);

const full: Mergeable = {
  xp: 120, goal: 30, sound: false, speed: 0.8, done: { "a-1": { date: "2026-12-01", xp: 40 } },
  missions: { m1: "ab", m2: "abcd" }, srs: { cat: { box: 2, due: "2026-12-05", ar: "قطة" }, dog: { box: 1, due: "2026-12-09", at: 50 } },
  gram: { u1: { b: { "0": 3, "1": 5 }, rounds: 2, best: 8 } }, streak: { last: "2026-12-10", count: 4 },
  daily: { date: "2026-12-10", xp: 30 }, profile: { level: "A2", at: 100 }, cur: { k: "l", id: "a-2", step: 3, at: 200 },
  mist: { "L:a-1:q:0": { t: "mcq", ok: 1, at: 300 }, gone: { gone: 1, at: 10 } }, cel: { first: "2026-12-01" },
  lvlSeen: 2, ptsSeen: 1, goalHit: "2026-12-09", celQ: ["x"], extra: { keep: 1 },
};
const other: Mergeable = {
  xp: 90, goal: 50, speed: 1, done: { "a-1": { date: "2026-12-02", xp: 10 }, "b-1": { date: "2026-12-03", xp: 25 } },
  missions: { m1: "abc", m3: "z" }, srs: { cat: { box: 2, due: "2026-12-07" }, dog: { box: 4, due: "2026-12-01", at: 60 }, sun: { box: 0, due: "2026-12-10" } },
  gram: { u1: { b: { "0": 4, "2": 1 }, rounds: 5, best: 6 }, u2: { b: { "0": 1 }, rounds: 1, best: 1 } },
  streak: { last: "2026-12-09", count: 9 }, daily: { date: "2026-12-09", xp: 70 }, profile: { level: "B1", at: 150 },
  cur: { k: "g", id: "u1", at: 150 }, mist: { "L:a-1:q:0": { gone: 1, at: 250 }, x: { t: "order", at: 5 } }, cel: { first: "2026-11-30", s3: "2026-12-02" },
  goalHit: "2026-12-10", other: true,
};
const ties: [Mergeable, Mergeable] = [
  { xp: 5, streak: { last: "2026-12-10", count: 2 }, daily: { date: "2026-12-10", xp: 5 }, profile: { at: 7, v: "a" }, cur: { at: 7, id: "a" },
    srs: { w: { box: 1, due: "2026-12-01" } }, mist: { k: { at: 3, v: "a" } }, lvlSeen: 0 },
  { xp: 5, streak: { last: "2026-12-10", count: 6 }, daily: { date: "2026-12-10", xp: 9 }, profile: { at: 7, v: "b" }, cur: { at: 7, id: "b" },
    srs: { w: { box: 1, due: "2026-12-01" } }, mist: { k: { at: 3, v: "b" } }, ptsSeen: null },
];

const prac: [Mergeable, Mergeable] = [
  { own: { "hp-01": 5 }, prac: { gaps: { at: 9, n: 1, s: ["a:0", "a:1"], q: ["a:1"], i: 1 }, quiz: { at: 2, n: 0, s: ["x:0"] }, order: { s: ["o:0"] } } },
  { own: { "g-pp": 7 }, prac: { gaps: { at: 5, n: 1, s: ["a:1", "b:0"] }, quiz: { at: 8, n: 1, s: ["y:0"] }, words: { at: 1, s: [] } } },
];

const fixtures: [string, Mergeable | null | undefined, Mergeable | null | undefined][] = [
  ["full vs other", full, other],
  ["ties on every last-edit field", ...ties],
  ["empty objects", {}, {}],
  ["one side empty", full, {}],
  ["missing a", null, full],
  ["missing b", full, undefined],
  ["both missing", null, null],
  ["streak without last", { streak: { count: 3 } }, { streak: { last: null, count: 5 } }],
  ["daily with no date on one side", { daily: { xp: 4 } }, { daily: { date: "2026-12-01", xp: 2 } }],
  ["srs: box tie broken by due, at on one side only", { srs: { w: { box: 2, due: "2026-12-09", at: 9 } } }, { srs: { w: { box: 2, due: "2026-12-03" } } }],
  ["srs: missing box", { srs: { w: { due: "2026-12-09" } } }, { srs: { w: { box: 0 } } }],
  ["profile on one side, cur null", { profile: { at: 1 }, cur: null }, { cur: { id: "x" } }],
  ["sound false must win over true", { sound: false }, { sound: true }],
  ["settings: the newer choice", { goal: 100, setAt: 9, sound: true }, { goal: 20, setAt: 5, sound: false, speed: "calm" }],
  ["settings: a new device never changed them", { goal: 50 }, { goal: 100, speed: "calm", sound: false, setAt: 5 }],
  ["settings: saved before the date existed", { goal: 50 }, { goal: 100 }],
  ["gram with no b and no rounds", { gram: { u: { best: 2 } } }, { gram: { u: { b: { "1": 2 } } } }],
  ["goalHit / counters on one side", { goalHit: "2026-12-01", ptsSeen: 4 }, { lvlSeen: 3 }],
  ["own and practice rounds", ...prac],
  ["practice on one side", prac[0], full],
  ["xp zero / goal zero", { xp: 0, goal: 0 }, { goal: 0 }],
];

describe("mergeState matches server/modules/progress/merge.ts", () => {
  for (const [name, a, b] of fixtures) {
    test.each([["a,b", a, b], ["b,a", b, a]])(`${name} (%s)`, (_order, x, y) => {
      const want = original(clone(x), clone(y));
      const got = mergeState(clone(x), clone(y));
      expect(got).toStrictEqual(want);
      expect(JSON.stringify(got)).toBe(JSON.stringify(want));
    });
  }
});

test("works on the parsed State type and its output parses back", () => {
  const a = parseState(full), b = parseState(other);
  const m = mergeState(a, b)!;
  expect(parseState(m)).toEqual(m);
  expect(m).toStrictEqual(original(structuredClone(a), structuredClone(b)));
});

test("pure: inputs are not changed, celQ dropped, unknown fields kept", () => {
  const a = clone(full), b = clone(other);
  const m = mergeState(a, b)!;
  expect(a).toStrictEqual(full);
  expect(b).toStrictEqual(other);
  expect(m.celQ).toBeUndefined();
  expect(m["other"]).toBe(true);
  expect(m.done).toEqual({ "a-1": other.done!["a-1"], "b-1": other.done!["b-1"] });
});

test("practice: the later round wins, seen items of the same cycle add up, a newer cycle does not", () => {
  const m = mergeState(clone(prac[0]), clone(prac[1]))!;
  expect(m.prac?.["gaps"]).toEqual({ at: 9, n: 1, s: ["a:0", "a:1", "b:0"], q: ["a:1"], i: 1 });
  expect(m.prac?.["quiz"]).toEqual({ at: 8, n: 1, s: ["y:0"] });
  expect(m.own).toEqual({ "hp-01": 5, "g-pp": 7 });
});

describe("settings between two devices", () => {
  const saved: Mergeable = { goal: 100, speed: "calm", sound: false };
  const settings = (m: Mergeable | null | undefined) => [m?.goal, m?.speed, m?.sound];
  test("signing in on a new phone keeps what the account chose, with or without a date", () => {
    expect(settings(mergeState<Mergeable>({ goal: 50 }, saved))).toEqual([100, "calm", false]);
    expect(settings(mergeState<Mergeable>({ goal: 50 }, { ...saved, setAt: 5 }))).toEqual([100, "calm", false]);
  });
  test("the last change reaches the other device, even back to the default", () => {
    const newer: Mergeable = { goal: 50, speed: "native", sound: true, setAt: 9 };
    expect(settings(mergeState({ ...saved, setAt: 5 }, newer))).toEqual([50, "native", true]);
    expect(settings(mergeState(newer, { ...saved, setAt: 5 }))).toEqual([50, "native", true]);
  });
});
