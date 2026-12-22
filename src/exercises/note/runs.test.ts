import { englishRuns } from "./runs";

test("English runs are cut out whole, signs between words included", () => {
  expect(englishRuns("عملت / بقالي (have + V3)")).toEqual([
    { text: "عملت / بقالي (", en: false },
    { text: "have + V3", en: true },
    { text: ")", en: false },
  ]);
  expect(englishRuns("make ولا do ولا take؟").filter(r => r.en).map(r => r.text)).toEqual(["make", "do", "take"]);
});

test("Arabic-only text and bare numbers stay one Arabic piece", () => {
  expect(englishRuns("3 أسئلة تحلل بيها أي شخصية")).toEqual([{ text: "3 أسئلة تحلل بيها أي شخصية", en: false }]);
});

test("an English run at the end loses no character", () => {
  const runs = englishRuns("حسّ البيزنس: الـ traction");
  expect(runs.map(r => r.text).join("")).toBe("حسّ البيزنس: الـ traction");
  expect(runs.at(-1)).toEqual({ text: "traction", en: true });
});
