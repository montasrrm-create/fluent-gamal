import type { Catalog, GrammarCard, LessonCard } from "@schema/catalog";
import { emptyState, type State } from "../progress/state";
import { inferProfile } from "../progress/profile";
import { levelProgress, lockedCount, pathList, pathNext, type PathInput } from "./path";
import { drillAllowed, openedBySelf, otherUnits, practiceLessons, reviewMistakes, scopeUnits, topicGroups } from "./scope";

const lesson = (id: string, over: Partial<LessonCard> = {}): LessonCard => ({ id, track: id.slice(0, 2), lvl: "A2", title: id, minutes: 5, tier: "free", source: "built-in", ...over });
const unit = (id: string, track: string, over: Partial<GrammarCard> = {}): GrammarCard => ({ id, track, lvl: "A2", title: id, titleEn: "", tier: "free", source: "built-in", ...over });
const catalog: Catalog = {
  tracks: [{ id: "hp", name: "هاري" }, { id: "st", name: "شارك" }, { id: "nw", name: "جديد" }],
  lessons: [lesson("hp-01", { lvl: "A1" }), lesson("hp-pro", { tier: "pro" }), lesson("st-01"), lesson("st-02"), lesson("st-pro", { tier: "pro" }), lesson("nw-01", { lvl: "A1" })],
  grammar: [unit("g-hp", "hp"), unit("g-st", "st"), unit("g-hp-pro", "hp", { tier: "pro" })],
  articles: [], labs: [],
};
const learner = (more: Partial<State> = {}): State => ({ ...emptyState(), profile: { interests: ["st"], onb: 1 }, ...more });
const x = (state: State): PathInput => ({ state, catalog, plan: "free" });
const mist = (at: number) => ({ t: "say", en: "Hi", at });

test("a learner who chose only st never gets an hp item: path, practice, grammar, teaser", () => {
  const all = x(learner());
  expect(pathList(all).map(s => s.id)).toEqual(["st-01", "st-02", "g-st"]);
  expect(practiceLessons(all).map(l => l.id)).toEqual(["st-01", "st-02"]);
  expect(scopeUnits(all).map(u => u.id)).toEqual(["g-st"]);
  expect(otherUnits(all).map(u => u.id)).toEqual(["g-hp", "g-hp-pro"]);
  expect(lockedCount(all)).toBe(1);
  expect(levelProgress(all)).toMatchObject({ level: "A2", total: 3 });
});

test("everything chosen is finished: no next step, never another track", () => {
  const done = learner({ done: { "st-01": true, "st-02": true }, gram: { "g-st": { rounds: 1 } } });
  expect(pathNext(x(done))).toBeNull();
});

test("a track uploaded tomorrow is only under «مواضيع تانية»", () => {
  expect(topicGroups(x(learner())).others.map(t => t.id)).toEqual(["hp", "nw"]);
});

test("resume: an old auto-started hp lesson does not come back; one they opened themselves does", () => {
  const old = learner({ cur: { k: "l", id: "hp-01", step: 2, at: 1 } });
  expect(pathNext(x(old))?.id).toBe("st-01");
  expect(pathNext(x(openedBySelf(old, { id: "hp-01", track: "hp" }, 2)))).toMatchObject({ id: "hp-01", resume: true, step: 2 });
  expect(openedBySelf(learner(), { id: "st-01", track: "st" }, 2).own).toBeUndefined();
});

test("review shows chosen, finished and self-opened sources; the rest is kept but hidden", () => {
  const state = learner({ mist: { "L:hp-01:q:0": mist(1), "L:st-01:q:0": mist(2), "G:g-hp:0": mist(3), "G:g-st:0": mist(4), "L:gone:q:0": mist(5), "P:a1": mist(6) } });
  const keys = (s: State) => reviewMistakes(x(s)).map(m => m.key).sort();
  expect(keys(state)).toEqual(["G:g-st:0", "L:gone:q:0", "L:st-01:q:0", "P:a1"]);
  expect(keys({ ...state, done: { "hp-01": true } })).toContain("L:hp-01:q:0");
  expect(keys({ ...state, own: { "g-hp": 1 } })).toContain("G:g-hp:0");
  expect(Object.keys(state.mist)).toHaveLength(6);
});

test("a lesson's grammar step from an unchosen track is left out", () => {
  expect(drillAllowed(learner(), "st", "hp")).toBe(false);
  expect(drillAllowed(learner(), "hp", "hp")).toBe(true);
  expect(drillAllowed(learner(), "hp", "st")).toBe(true);
});

test("no interests saved: inferred from finished and started lessons, otherwise nothing", () => {
  const none = { ...emptyState(), profile: { onb: 1 } };
  expect(pathNext(x(none))).toBeNull();
  expect(practiceLessons(x(none))).toEqual([]);
  expect(inferProfile(none, catalog.lessons, 5)).toBe(none);
  const some = inferProfile({ ...none, done: { "hp-01": true }, cur: { k: "l", id: "st-01" } }, catalog.lessons, 5);
  expect(some.profile?.["interests"]).toEqual(["hp", "st"]);
});
