import { hasArabic, splitScripts } from "./splitScripts";
import { fixture } from "./fixture";

test("English runs are cut out of Arabic text; spaces, digits and Arabic punctuation stay Arabic", () => {
  expect(splitScripts(fixture.example!)).toEqual([
    { en: false, text: "اختار شخصية بتحبها وجاوب على الـ 3 أسئلة. مثلًا: " },
    { en: true, text: "At first, he was… but he turned out to be… He never gave up because…" },
  ]);
  expect(splitScripts("قول give up، وبعدين (find out) تاني")).toEqual([
    { en: false, text: "قول " }, { en: true, text: "give up" }, { en: false, text: "، وبعدين (" },
    { en: true, text: "find out" }, { en: false, text: ") تاني" },
  ]);
});

test("pure English or pure Arabic is a single run", () => {
  expect(splitScripts("Hello there.")).toEqual([{ en: true, text: "Hello there." }]);
  expect(splitScripts("مثال بسيط")).toEqual([{ en: false, text: "مثال بسيط" }]);
  expect(hasArabic("Hello")).toBe(false);
  expect(hasArabic("مثال: Hi")).toBe(true);
});
