// Which lines of an Arabic explanation become left-to-right lines of their own.
import { exampleLines } from "./lines";
import { parseRich } from "./richParse";

const ltr = (html: string) => JSON.stringify(exampleLines(parseRich(html))).includes('"dir":"ltr"');

test("a line of English words is an English line, also when it starts with a sum of money", () => {
  expect(ltr("<p>كلام</p><p>She bakes at four.</p>")).toBe(true);
  expect(ltr("<p>كلام</p><p>$100,000 = a hundred thousand dollars</p>")).toBe(true);
});
test("a numbered heading, a sum and a short term stay in the Arabic line", () => {
  expect(ltr("<p>كلام</p><p>1. Present perfect continuous</p>")).toBe(false);
  expect(ltr("<p>كلام</p><p>60 ÷ 400 = 15%</p>")).toBe(false);
  expect(ltr("<p>كلام</p><p>$500 a month</p>")).toBe(false);
});
