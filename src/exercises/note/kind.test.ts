import kind from "./kind";
import { fixture } from "./fixture";

test("the fixture is valid, with or without examples", () => {
  expect(kind.schema.safeParse(fixture).success).toBe(true);
  const { examples: _, ...bare } = fixture;
  expect(kind.schema.safeParse(bare).success).toBe(true);
});

test("refuses unsafe HTML, an English-only title, Arabic in an example and too many examples", () => {
  expect(kind.schema.safeParse({ ...fixture, html: "<script>x</script>" }).success).toBe(false);
  expect(kind.schema.safeParse({ ...fixture, title: "Second conditional" }).success).toBe(false);
  expect(kind.schema.safeParse({ ...fixture, examples: ["I am جاي"] }).success).toBe(false);
  expect(kind.schema.safeParse({ ...fixture, examples: Array.from({ length: 7 }, (_, i) => `Example ${i}.`) }).success).toBe(false);
  expect(kind.schema.safeParse({ ...fixture, examples: [] }).success).toBe(false);
});
