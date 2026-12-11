import { emptyState, type State } from "./state";
import { addWords, addXP, answerMistake, clearMistake, dayBefore, localDate, markLessonDone, pruneGone, recordMistake, saveForLater, GONE_KEEP_MS } from "./rules";

const with_ = (p: Partial<State>): State => ({ ...emptyState(), ...p });

test("dates", () => {
  expect(dayBefore("2026-03-01")).toBe("2026-02-28");
  expect(dayBefore("2024-03-01")).toBe("2024-02-29");
  expect(dayBefore("2027-01-01")).toBe("2026-12-31");
  expect(localDate(new Date(2026, 11, 5, 23, 59).getTime())).toBe("2026-12-05");
});

describe("addXP", () => {
  test("first practice ever: streak 1, today's points", () => {
    const s = addXP(emptyState(), 10, "2026-12-10");
    expect(s).toMatchObject({ xp: 10, daily: { date: "2026-12-10", xp: 10 }, streak: { last: "2026-12-10", count: 1 } });
  });
  test("same day adds up, streak unchanged", () => {
    const s = addXP(addXP(emptyState(), 10, "2026-12-10"), 5, "2026-12-10");
    expect(s).toMatchObject({ xp: 15, daily: { xp: 15 }, streak: { count: 1 } });
  });
  test("next day: streak +1, daily resets; a gap: streak back to 1", () => {
    const s = with_({ xp: 50, streak: { last: "2026-12-09", count: 4 }, daily: { date: "2026-12-09", xp: 40 } });
    expect(addXP(s, 5, "2026-12-10")).toMatchObject({ xp: 55, daily: { date: "2026-12-10", xp: 5 }, streak: { last: "2026-12-10", count: 5 } });
    expect(addXP(s, 5, "2026-12-12").streak).toEqual({ last: "2026-12-12", count: 1 });
  });
  test("pure", () => {
    const s = emptyState();
    addXP(s, 10, "2026-12-10");
    expect(s).toEqual(emptyState());
  });
});

test("markLessonDone: bonus only the first time, clears the resume point of that lesson", () => {
  const s0 = with_({ cur: { k: "l", id: "a-1", step: 3, at: 1 } });
  const s1 = markLessonDone(s0, "a-1", 30, "2026-12-10");
  expect(s1.done["a-1"]).toEqual({ date: "2026-12-10", xp: 55 });
  expect(s1.xp).toBe(25);
  expect(s1.cur).toBeNull();
  const s2 = markLessonDone(s1, "a-1", 20, "2026-12-11");
  expect(s2.done["a-1"]).toEqual({ date: "2026-12-11", xp: 20 });
  expect(s2.xp).toBe(25);
  const other = with_({ cur: { k: "l", id: "b-1", at: 1 } });
  expect(markLessonDone(other, "a-1", 0, "2026-12-10").cur).toEqual({ k: "l", id: "b-1", at: 1 });
});

describe("mistakes", () => {
  const p = { t: "mcq", q: "I ___ tea", opts: ["drink", "eat"], a: "drink" };
  test("record / later / clear like the old code", () => {
    expect(recordMistake(emptyState(), "k", p, 7).mist["k"]).toEqual({ ...p, ok: 0, at: 7 });
    expect(saveForLater(emptyState(), "k", p, 7).mist["k"]).toEqual({ ...p, skip: 1, ok: 0, at: 7 });
    expect(clearMistake(emptyState(), "k", 9).mist["k"]).toEqual({ gone: 1, at: 9 });
    const s = emptyState();
    expect(recordMistake(s, "", p, 1)).toBe(s);
    expect(recordMistake(s, "k", null, 1)).toBe(s);
    expect(saveForLater(s, "k", undefined, 1)).toBe(s);
  });
  test("answerMistake: right twice clears, wrong resets", () => {
    let s = recordMistake(emptyState(), "k", p, 1);
    s = answerMistake(s, "k", true, 2);
    expect(s.mist["k"]).toMatchObject({ ok: 1, at: 2 });
    s = answerMistake(s, "k", false, 3);
    expect(s.mist["k"]).toMatchObject({ ok: 0, at: 3 });
    s = answerMistake(answerMistake(s, "k", true, 4), "k", true, 5);
    expect(s.mist["k"]).toEqual({ gone: 1, at: 5 });
    expect(answerMistake(s, "k", true, 6)).toBe(s);
    expect(answerMistake(s, "nope", true, 6)).toBe(s);
  });
  test("pruneGone forgets old cleared entries only", () => {
    const now = 100 * 864e5;
    const s = with_({ mist: { old: { gone: 1, at: now - GONE_KEEP_MS - 1 }, fresh: { gone: 1, at: now }, open: { t: "mcq", at: 0 }, noAt: { gone: 1 } } });
    expect(Object.keys(pruneGone(s, now).mist)).toEqual(["fresh", "open", "noAt"]);
    const clean = with_({ mist: { open: { at: 0 } } });
    expect(pruneGone(clean, now)).toBe(clean);
  });
});

test("addWords: new words due today, known words untouched (like srsAdd)", () => {
  const s0 = { ...emptyState(), srs: { coffee: { ar: "قهوة", ex: "", box: 3, due: "2026-12-20", at: 5 } } };
  const s1 = addWords(s0, [["coffee", "قهوة"], ["tea", "شاي", "I like tea."]], "2026-12-11");
  expect(s1.srs["coffee"]).toEqual(s0.srs.coffee);
  expect(s1.srs["tea"]).toEqual({ ar: "شاي", ex: "I like tea.", box: 0, due: "2026-12-11" });
  expect(addWords(s1, [["tea", "شاي"]], "2026-12-12")).toBe(s1);
});
