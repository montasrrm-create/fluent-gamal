import type { TrackItem } from "@services/progress/trackItems";
import { trackCounts } from "./counts";

const items = (kind: TrackItem["kind"], n: number, done = 0, tier = "free"): TrackItem[] =>
  Array.from({ length: n }, (_, i) => ({ kind, id: `${kind}-${i}`, tier, done: i < done, date: undefined }));

describe("the counter of a track", () => {
  it("counts each kind that is in it", () => {
    expect(trackCounts([...items("lesson", 6, 2), ...items("grammar", 7)], "free").open).toEqual(["2 من 6 دروس", "0 من 7 قواعد"]);
    expect(trackCounts([...items("lesson", 1), ...items("article", 1, 1), ...items("lab", 3)], "pro").open).toEqual(["0 من 1 درس", "1 من 1 مقالة", "0 من 3 تطبيقات"]);
  });
  it("a grammar-only track counts its rules, never «0 من 0»", () => {
    const c = trackCounts(items("grammar", 37, 3, "pro"), "pro");
    expect(c).toMatchObject({ open: ["3 من 37 قاعدة"], locked: [] });
    expect(c.ratio).toBeCloseTo(3 / 37);
    expect(trackCounts(items("grammar", 37, 0, "pro"), "free")).toEqual({ open: [], locked: ["37 قاعدة"], ratio: 0 });
    expect(trackCounts([], "free")).toEqual({ open: [], locked: [], ratio: 0 });
  });
  it("one free article does not hide what Pro opens", () => {
    const track = [...items("article", 1), ...items("lesson", 6, 0, "pro"), ...items("grammar", 5, 0, "pro")];
    expect(trackCounts(track, "free")).toMatchObject({ open: ["0 من 1 مقالة"], locked: ["6 دروس", "5 قواعد"] });
  });
});
