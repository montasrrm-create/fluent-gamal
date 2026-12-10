import kind, { toItem } from "./kind";
import { fixture } from "./fixture";
import { checkOrder } from "./check";
import { shuffleWords } from "./shuffle";

const items = () => kind.items!(kind.schema.parse(fixture));

test("schema accepts the fixture and refuses too few / too many words, double spaces and a missing Arabic", () => {
  expect(kind.schema.safeParse(fixture).success).toBe(true);
  const bad = (en: string, ar = "جملة") => kind.schema.safeParse({ items: [{ en, ar }] }).success;
  expect(bad("Go home")).toBe(false);
  expect(bad("one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen")).toBe(false);
  expect(bad("I  am here")).toBe(false);
  expect(bad("I am here", "")).toBe(false);
  expect(bad("I am here")).toBe(true);
});

test("fixture has a long sentence (12-14 words)", () => {
  expect(fixture.items.some(s => s.en.split(" ").length >= 12 && s.en.split(" ").length <= 14)).toBe(true);
});

test("tiles are the sentence's words, shuffled the same way every time", () => {
  const [a] = items(), [b] = items();
  expect(a!.tiles).toEqual(b!.tiles);
  expect([...a!.tiles].sort()).toEqual("I will never give up".split(" ").sort());
});

test("shuffle never returns the right order for 3+ words, across many seeds", () => {
  const sentences = ["I am here", "a b a", "the cat saw the dog", fixture.items[2]!.en];
  for (const s of sentences) for (let seed = 0; seed < 300; seed++) {
    const w = s.split(" ");
    const out = shuffleWords(w, seed);
    expect(out.join(" ")).not.toBe(s);
    expect([...out].sort()).toEqual([...w].sort());
  }
});

test("shuffle is pure and seed-dependent", () => {
  const w = "one two three four five six".split(" ");
  expect(shuffleWords(w, 7)).toEqual(shuffleWords(w, 7));
  expect(w).toEqual("one two three four five six".split(" "));
});

test("right order is right; case and end punctuation are ignored", () => {
  const item = toItem({ en: "She found out the truth.", ar: "هي عرفت الحقيقة" }, 0);
  expect(checkOrder(item, ["She", "found", "out", "the", "truth."])).toEqual({ verdict: "right", wrongAt: [] });
  expect(checkOrder(item, ["she", "found", "out", "the", "truth"]).verdict).toBe("right");
});

test("wrong order reports the misplaced positions", () => {
  const item = toItem({ en: "She found out the truth", ar: "هي عرفت الحقيقة" }, 0);
  expect(checkOrder(item, ["She", "out", "found", "the", "truth"])).toEqual({ verdict: "wrong", wrongAt: [1, 2] });
});

test("repeated words: either copy in the right place counts", () => {
  const item = toItem({ en: "the cat saw the dog", ar: "القطة شافت الكلب" }, 0);
  expect(checkOrder(item, ["the", "cat", "saw", "the", "dog"]).verdict).toBe("right");
});
