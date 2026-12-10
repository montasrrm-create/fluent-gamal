import kind from "./kind";
import { fixture } from "./fixture";
import { check__Pascal__ } from "./check";

test("the right answer is right, another is wrong", () => {
  const item = kind.items!(kind.schema.parse(fixture))[0]!;
  expect(check__Pascal__(item, item.answer)).toBe("right");
  expect(check__Pascal__(item, item.answer + " not")).toBe("wrong");
});
