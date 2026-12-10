import kind from "./kind";
import { checkGap } from "./check";

const data = { items: [
  { text: "I ___ coffee every day.", answer: "drink" },
  { text: "She ___ to work.", answer: "walks" },
  { text: "They ___ late.", answer: "drink" },
] };

test("schema accepts a valid step and refuses a gap without ___", () => {
  expect(kind.schema.safeParse(data).success).toBe(true);
  expect(kind.schema.safeParse({ items: [{ text: "no gap", answer: "x" }, ...data.items] }).success).toBe(false);
});

test("items split the sentence and share the distinct answers as choices", () => {
  const [first] = kind.items!(kind.schema.parse(data));
  expect(first).toEqual({ before: "I ", after: " coffee every day.", answer: "drink", choices: ["drink", "walks"] });
});

test("check is case-insensitive", () => {
  const item = kind.items!(kind.schema.parse(data))[0]!;
  expect(checkGap(item, "Drink")).toBe("right");
  expect(checkGap(item, "walks")).toBe("wrong");
});
