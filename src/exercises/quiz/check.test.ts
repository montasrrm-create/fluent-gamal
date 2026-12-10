import kind from "./kind";
import { fixture } from "./fixture";
import { checkQuiz } from "./check";

const items = kind.items!(kind.schema.parse(fixture));

test("the right index is right, another is wrong", () => {
  const item = items[0]!;
  expect(checkQuiz(item, 1)).toBe("right");
  expect(checkQuiz(item, 0)).toBe("wrong");
});

test("an opinion question accepts any pick as done", () => {
  const item = items.find(i => i.answer === null)!;
  expect(item.options.map((_, k) => checkQuiz(item, k))).toEqual(item.options.map(() => "done"));
});

test("schema refuses duplicate options, an answer out of range, and disallowed HTML in why", () => {
  const base = { q: "Pick one", options: ["a", "b"], answer: 0 };
  const ok = (i: object) => kind.schema.safeParse({ items: [i] }).success;
  expect(ok(base)).toBe(true);
  expect(ok({ ...base, answer: null })).toBe(true);
  expect(ok({ ...base, options: ["a", "a"] })).toBe(false);
  expect(ok({ ...base, answer: 2 })).toBe(false);
  expect(ok({ ...base, answer: -1 })).toBe(false);
  expect(ok({ ...base, why: "<script>x</script>" })).toBe(false);
});
