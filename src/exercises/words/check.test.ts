import kind from "./kind";
import { fixture } from "./fixture";
import { checkWords } from "./check";

test("the fixture is valid and every word is one item", () => {
  const items = kind.items!(kind.schema.parse(fixture));
  expect(items).toHaveLength(fixture.items.length);
  expect(items[0]).toMatchObject({ en: "give up", ar: "يستسلم / يبطّل" });
});

test("schema refuses Arabic in en, English in ar, repeats and too few words", () => {
  const ok = fixture.items;
  expect(kind.schema.safeParse({ items: [{ en: "شجاع", ar: "شجاع" }, ...ok] }).success).toBe(false);
  expect(kind.schema.safeParse({ items: [{ en: "lemme", ar: "let me" }, ...ok] }).success).toBe(false);
  expect(kind.schema.safeParse({ items: [{ en: "Brave", ar: "جريء" }, ...ok] }).success).toBe(false);
  expect(kind.schema.safeParse({ items: ok.slice(0, 3) }).success).toBe(false);
});

test("item key is the word, so it survives reordering", () => {
  expect(kind.itemKey!({ en: "Give Up", ar: "يستسلم" }, 3)).toBe("give up");
});

test("self-report maps to a verdict", () => {
  expect(checkWords("knew")).toBe("right");
  expect(checkWords("didnt")).toBe("wrong");
});
