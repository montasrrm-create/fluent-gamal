import { compareSentences, words } from "./compare";

test("numbers and contractions compare as words", () => {
  expect(words("I don't have $50,000.")).toEqual(["i", "do", "not", "have", "fifty", "thousand", "dollars"]);
});

test("same sentence = 100, missing words are marked", () => {
  expect(compareSentences("I want to go home", "i want to go home!").score).toBe(100);
  const c = compareSentences("I want to go home", "I go home");
  expect(c.reference.filter(w => !w.hit).map(w => w.word)).toEqual(["want", "to"]);
  expect(c.score).toBe(60);
});
