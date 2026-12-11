import { createStore, memoryBackend } from "../storage/store";
import { createProgress } from "./progress";
import { addXP } from "./rules";
import { STORAGE_KEY } from "./state";

const NOW = new Date(2026, 11, 10, 12).getTime();
const setup = (seed: Record<string, unknown> | null = null) => {
  const backend = memoryBackend(seed ? { [STORAGE_KEY]: JSON.stringify(seed) } : {});
  const store = createStore(backend);
  const p = createProgress({ store, now: () => NOW });
  const saved = () => JSON.parse(backend.dump()[STORAGE_KEY] ?? "null") as Record<string, unknown> | null;
  return { p, saved };
};

test("reads the old app's save and writes back under the same key, keeping unknown fields", () => {
  const { p, saved } = setup({ xp: 40, futureField: 1, streak: { last: "2026-12-09", count: 2 } });
  expect(p.get().xp).toBe(40);
  expect(p.dirty).toBe(false);
  p.update(s => addXP(s, 10, p.today()));
  expect(saved()).toMatchObject({ xp: 50, futureField: 1, streak: { last: "2026-12-10", count: 3 }, daily: { date: "2026-12-10", xp: 10 } });
  expect(p.dirty).toBe(true);
  p.markSynced();
  expect(p.dirty).toBe(false);
});

test("subscribe / unsubscribe; a rule that changes nothing saves and notifies nothing", () => {
  const { p, saved } = setup();
  const seen: number[] = [];
  const off = p.subscribe(s => seen.push(s.xp));
  p.update(s => s);
  expect(saved()).toBeNull();
  expect(p.dirty).toBe(false);
  p.update(s => addXP(s, 5, p.today()));
  off();
  p.update(s => addXP(s, 5, p.today()));
  expect(seen).toEqual([5]);
});

test("cleared mistakes older than 60 days are pruned on load", () => {
  const { p, saved } = setup({ mist: { a: { gone: 1, at: NOW - 61 * 864e5 }, b: { gone: 1, at: NOW } } });
  expect(Object.keys(p.get().mist)).toEqual(["b"]);
  expect(Object.keys((saved()?.["mist"] ?? {}) as object)).toEqual(["b"]);
  expect(p.dirty).toBe(false);
});

describe("applyOutcome", () => {
  const payload = { t: "mcq", q: "I ___ tea", opts: ["drink", "eat"], a: "drink" };
  test("solved / done: points only", () => {
    const { p } = setup();
    p.applyOutcome("a-1", "q:0", { kind: "solved", firstTry: true, points: 10 });
    p.applyOutcome("a-1", "q:1", { kind: "done", points: 5 });
    expect(p.get()).toMatchObject({ xp: 15, mist: {} });
  });
  test("mistake: into «غلطاتك» under the old key, plus retry points", () => {
    const { p } = setup();
    p.applyOutcome("a-1", "q:2", { kind: "mistake", points: 5 }, payload);
    expect(p.get().mist["L:a-1:q:2"]).toEqual({ ...payload, ok: 0, at: NOW });
    expect(p.get().xp).toBe(5);
    p.applyOutcome("a-1", "q:3", { kind: "mistake", points: 0 }, payload);
    expect(p.get().xp).toBe(5);
  });
  test("later: «سبتها لبعدين» (skip:1), no points; without a payload nothing is saved", () => {
    const { p, saved } = setup();
    p.applyOutcome("a-1", "s:0", { kind: "later", points: 0 });
    expect(saved()).toBeNull();
    p.applyOutcome("a-1", "s:0", { kind: "later", points: 0 }, payload);
    expect(p.get().mist["L:a-1:s:0"]).toEqual({ ...payload, skip: 1, ok: 0, at: NOW });
    expect(p.get().xp).toBe(0);
  });
});
