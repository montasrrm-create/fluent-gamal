import { normalizeAnswer, sameAnswer } from "./normalize";

test("ignores case, curly quotes, end punctuation and spaces", () => {
  expect(normalizeAnswer("  It’s  FINE! ")).toBe("it's fine");
  expect(sameAnswer("Don't", "don’t.")).toBe(true);
  expect(sameAnswer("go", "went")).toBe(false);
});
