import { embedUrl, timeLabel } from "./kind";
import { fromLegacy } from "./legacy";
import { fixture } from "./fixture";

test("time label and embed address", () => {
  expect(timeLabel(75)).toBe("1:15");
  expect(embedUrl(fixture.items[0]!)).toContain("youtube-nocookie.com/embed/aqz-KE-bpKQ?start=75&end=95");
});

test("legacy: valid clips kept, broken ones dropped, none → undefined", () => {
  expect(fromLegacy({ clips: [fixture.items[0], { yt: "x" }] })).toEqual(fixture);
  expect(fromLegacy({ clips: [{}] })).toBeUndefined();
  expect(fromLegacy({})).toBeUndefined();
});
