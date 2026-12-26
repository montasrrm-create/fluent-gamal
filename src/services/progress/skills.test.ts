import type { Catalog } from "@schema/catalog";
import { bitSkills, earnedSkills, recordSkills } from "./skills";
import { emptyState, type State } from "./state";

const card = (id: string, track: string, tier: "free" | "pro" = "free") => ({ id, track, lvl: "A2" as const, title: id, tier, source: "built-in" as const });
const catalog: Catalog = {
  tracks: [{ id: "st", name: "Shark Tank والبيزنس", skill: "Shark Tank Business English", icon: "briefcase-business" }, { id: "am", name: "AI Models in English" }, { id: "lg", name: "المنطق" }],
  lessons: [{ ...card("st-01", "st"), minutes: 10 }, { ...card("st-02", "st"), minutes: 10 }, { ...card("st-p01", "st", "pro"), minutes: 10 }],
  grammar: [{ ...card("g-a", "st"), titleEn: "" }, { ...card("g-b", "hp"), titleEn: "" }],
  articles: [{ ...card("am-a01", "am"), minutes: 5 }, { ...card("am-a02", "am", "pro"), minutes: 5 }, { ...card("lg-a01", "lg"), minutes: 5 }],
  labs: [],
};
const state = (change: Partial<State>): State => ({ ...emptyState(), ...change });
const st = (s: State, plan: "free" | "pro" = "free") => bitSkills(s, catalog, plan).find(k => k.id === "st");

describe("Bit Skills", () => {
  it("a track is earned when everything the plan opens is done, dated by the last of it", () => {
    const s = state({ done: { "st-01": { date: "2026-12-20" }, "st-02": { date: "2026-12-24" } }, gram: { "g-a": { rounds: 1 } } });
    expect(st(s)).toMatchObject({ name: "Shark Tank Business English", done: 3, total: 3, locked: 1, earned: "2026-12-24" });
    expect(st(s, "pro")).toMatchObject({ done: 3, total: 4, earned: null });
  });
  it("not earned while something open is left", () => {
    expect(st(state({ done: { "st-01": { date: "2026-12-20" } } }))).toMatchObject({ done: 1, total: 3, earned: null });
  });
  it("fewer than two open things is not a skill on this plan; an Arabic-named track without a skill name gets a readable English one", () => {
    const s = state({ read: { "am-a01": "2026-12-25", "lg-a01": "2026-12-25" } });
    const all = bitSkills(s, catalog, "free");
    expect(all.find(k => k.id === "am")).toMatchObject({ name: "AI Models in English", total: 1, locked: 1, earned: null });
    expect(all.find(k => k.id === "lg")).toMatchObject({ name: "LG English", earned: null });
  });
  it("English Grammar takes every grammar unit", () => {
    const g = bitSkills(state({ gram: { "g-a": { rounds: 2 }, "g-b": { rounds: 1 } } }), catalog, "free").find(k => k.id === "grammar");
    expect(g).toMatchObject({ name: "English Grammar", done: 2, total: 2, earned: null });   // complete, no date kept yet
  });
  it("once recorded, a skill stays earned when its track grows", () => {
    const s = state({ done: { "st-01": { date: "2026-12-20" }, "st-02": { date: "2026-12-24" } }, gram: { "g-a": { rounds: 1 }, "g-b": { rounds: 1 } } });
    const kept = recordSkills(s, bitSkills(s, catalog, "free"), "2026-12-26");
    expect(kept.cel).toEqual({ "skill-st": "2026-12-24", "skill-grammar": "2026-12-26" });
    const grown = { ...catalog, lessons: [...catalog.lessons, { ...card("st-03", "st"), minutes: 10 }] };
    expect(earnedSkills(bitSkills(kept, grown, "free")).map(k => k.id)).toEqual(["grammar", "st"]);
    expect(recordSkills(kept, bitSkills(kept, grown, "free"), "2026-12-27")).toBe(kept);
  });
});
