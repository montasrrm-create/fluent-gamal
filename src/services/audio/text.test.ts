import { TTS_MAX, ttsClean, ttsLively, ttsSplit } from "./text";

test("clean drops Arabic, emoji, hints and normalises quotes", () => {
  expect(ttsClean("“Hi” — it’s [me|hint] مرحبا 😀…")).toBe('"Hi" - it\'s me ...');
  expect(ttsClean(null)).toBe("");
});

test("a bare word or two gets the lively form", () => {
  expect(ttsLively("profit")).toBe("Profit!");
  expect(ttsLively("good morning")).toBe("Good morning!");
  expect(ttsLively("I am here.")).toBe("I am here.");
});

test("split: one clip per sentence, Mr. kept with its name, junk glued, long cut at a comma", () => {
  expect(ttsSplit("Hello there. How are you?\nFine!")).toEqual(["Hello there.", "How are you?", "Fine!"]);
  expect(ttsSplit("I met Mr. Smith today.")).toEqual(["I met Mr. Smith today."]);
  expect(ttsSplit("Arabic only: مرحبا")).toEqual(["Arabic only:"]);
  expect(ttsSplit("مرحبا")).toEqual([]);
  const long = Array.from({ length: 60 }, (_, i) => `part${i},`).join(" ");
  const parts = ttsSplit(long);
  expect(parts.length).toBeGreaterThan(1);
  expect(parts.every(p => p.length <= TTS_MAX + 1)).toBe(true);
});
