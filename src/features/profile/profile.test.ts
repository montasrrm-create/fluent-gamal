import { dayText, monthsText, statusText, whatsappLink } from "./plan";
import { hourText } from "./hours";

test("a subscription in words", () => {
  expect([1, 2, 3, 12].map(monthsText)).toEqual(["شهر", "شهرين", "3 شهور", "12 شهر"]);
  expect(dayText("not a date")).toBe("");
  expect(statusText("revoked")).toBe("اتلغى");
  expect(decodeURIComponent(whatsappLink("a@b.co"))).toContain("الإيميل بتاعي: a@b.co");
});

test("hours read the Egyptian way", () => {
  expect([8, 12, 16, 22].map(hourText)).toEqual(["8 الصبح", "12 الضهر", "4 العصر", "10 بالليل"]);
});
