import kind from "./kind";
import { fixture } from "./fixture";
import { checkShadow, feedback, saidAloud } from "./check";

const item = { en: "I want to go home" };

test("schema accepts the fixture and refuses Arabic in en, a repeated sentence and > 160 chars", () => {
  expect(kind.schema.safeParse(fixture).success).toBe(true);
  expect(kind.schema.safeParse({ items: [{ en: "عايز أروح" }] }).success).toBe(false);
  expect(kind.schema.safeParse({ items: [{ en: "Hi there." }, { en: "hi there." }] }).success).toBe(false);
  expect(kind.schema.safeParse({ items: [{ en: "a".repeat(161) }] }).success).toBe(false);
});

test("items are the sentences, keyed by the sentence", () => {
  const items = kind.items!(kind.schema.parse(fixture));
  expect(items).toHaveLength(fixture.items.length);
  expect(kind.itemKey!(items[0]!, 0)).toBe(fixture.items[0]!.en.toLowerCase());
});

test("70% or more is right, with score and tries", () => {
  expect(checkShadow(item, "i want to go home", 1).result).toEqual({ verdict: "right", tries: 1, score: 100 });
  const ok = checkShadow(item, "I want go home", 2);   // 4 of 5 words = 80
  expect(ok.result).toEqual({ verdict: "right", tries: 2, score: 80 });
  const bad = checkShadow(item, "I go home", 3);       // 3 of 5 = 60
  expect(bad.result).toEqual({ verdict: "wrong", tries: 3, score: 60 });
  expect(bad.words.filter(w => !w.hit).map(w => w.word)).toEqual(["want", "to"]);
});

test("feedback line by score; no mic gives done", () => {
  expect(feedback(95)).toBe("ممتاز");
  expect(feedback(90)).toBe("ممتاز");
  expect(feedback(70)).toBe("كويس جدًا");
  expect(feedback(69)).toMatch(/^جرّب تاني/);
  expect(saidAloud()).toEqual({ verdict: "done", tries: 1 });
});
