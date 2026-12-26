// آخر تحديث: 2026-12-25
// Nothing drawn over something else, nothing glued to an edge: every page, every exercise type and a whole lesson, at
// phone, tablet and desktop width (the projects in playwright.config.ts). The rules: tests/e2e/lib/layout.ts.
// Every screen of every real lesson, at 4 widths, is `npm run audit:layout`.
import { expect, test, type Page } from "@playwright/test";
import { layoutProblems } from "./lib/layout";
import { LEARNER, NO_AUDIO, openAs } from "./lib/page";

const PAGES = ["/index.html", "/topics.html", "/grammar.html", "/grammar.html?u=g-pp", "/practice.html", "/review.html", "/profile.html", "/start.html", "/read.html", "/lab.html", "/certificate.html", "/404.html"];
const problems = (page: Page) => page.evaluate(layoutProblems);

for (const address of PAGES) {
  test(`layout: ${address}`, async ({ page }) => {
    const errors = await openAs(page, address === "/start.html" ? null : LEARNER, address);   // a learner who started is sent home
    await page.waitForLoadState("networkidle");
    await page.waitForTimeout(400);
    expect(await problems(page)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("layout: every exercise type in the gallery", async ({ page }) => {
  await page.addInitScript(NO_AUDIO);
  await page.goto("/src/pages/gallery/index.html");
  await page.waitForSelector("[data-type] [data-src]");
  await page.waitForTimeout(300);
  expect(await problems(page)).toEqual([]);
});

test("layout: a whole lesson, with the meaning of a word open", async ({ page }) => {
  await page.addInitScript(NO_AUDIO);
  await page.goto("/src/pages/lesson/index.html?id=demo");
  await page.waitForSelector("[data-src='features/lesson/Segments.tsx']");
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(200);
    const word = page.locator("[role=button][aria-pressed=false]").filter({ visible: true }).last();
    if (i < 3 && await word.count()) {
      await word.click();
      await page.waitForTimeout(150);
      expect(await problems(page), `screen ${i}, a word open`).toEqual([]);
      await page.keyboard.press("Escape");
    }
    expect(await problems(page), `screen ${i}`).toEqual([]);
    if (await page.locator("[data-src='features/lesson/LessonEnd.tsx']").count()) break;
    const next = page.getByRole("button", { name: /^(كمّل|تخطّى|خلصت القصة)$/ }).first();
    if (await next.count()) await next.click();
    else await page.getByRole("button").filter({ hasText: /عرفتها|خلصت|فهمت|تمام|يلا/ }).first().click();
  }
  await expect(page.locator("[data-src='features/lesson/LessonEnd.tsx']")).toBeVisible();
});
