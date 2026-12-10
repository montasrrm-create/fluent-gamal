import kind from "./kind";
import { fixture } from "./fixture";
import { checkTranslate, enoughWords, verdictFor } from "./check";

const items = kind.items!(kind.schema.parse(fixture));
const first = items[0]!;

test("schema accepts the fixture and refuses English in the Arabic field", () => {
  expect(kind.schema.safeParse(fixture).success).toBe(true);
  expect(kind.schema.safeParse({ items: [{ ar: "I was scared", en: "I was scared" }] }).success).toBe(false);
  expect(kind.schema.safeParse({ items: [] }).success).toBe(false);
});

test("verdict mapping: 100 right, 85+ close, 60+ done, below wrong", () => {
  expect(verdictFor(100)).toBe("right");
  expect(verdictFor(99)).toBe("close");
  expect(verdictFor(85)).toBe("close");
  expect(verdictFor(84)).toBe("done");
  expect(verdictFor(60)).toBe("done");
  expect(verdictFor(59)).toBe("wrong");
  expect(verdictFor(0)).toBe("wrong");
});

test("the reference itself is right with score 100, ignoring case and punctuation", () => {
  expect(checkTranslate(first, "neville was scared but he never gave up")).toMatchObject({ verdict: "right", score: 100 });
});

test("contractions and digits count as the same words", () => {
  expect(checkTranslate(items[2]!, "I only have fifty pounds").score).toBe(100);
  expect(checkTranslate(first, "Neville was scared, but he didn't give up").verdict).not.toBe("right");
});

test("missed words are marked and the score is included", () => {
  const r = checkTranslate(first, "Neville was scared but never gave up");
  expect(r.reference.filter(w => !w.hit).map(w => w.word)).toEqual(["he"]);
  expect(r.score).toBe(88);
  expect(r.verdict).toBe("close");
  expect(checkTranslate(first, "I like cats very much").verdict).toBe("wrong");
});

test("fewer than 2 words is not enough to compare", () => {
  expect(enoughWords("  scared ")).toBe(false);
  expect(enoughWords("")).toBe(false);
  expect(enoughWords("he was")).toBe(true);
});
