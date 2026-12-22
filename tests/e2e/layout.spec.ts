// Nothing may be wider than the screen, and no text may spill out of its box: every step type in the gallery, at
// every width. Two checks, because text can overflow a box that itself stays in place:
//   1. an element reaching past the screen edge
//   2. an element whose content is wider than the element (scrollWidth > clientWidth) without scrolling on purpose
// A failure names the source file (data-src) and the text.
import { test, expect } from "@playwright/test";
import { NO_AUDIO, overflowing } from "./lib/page";

test("gallery: every type fits the screen", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/src/pages/gallery/index.html");
  await page.waitForSelector("[data-type] [data-src]");
  await page.waitForTimeout(300);
  expect(errors).toEqual([]);
  expect(await overflowing(page)).toEqual([]);
});

// The demo lesson, step by step: every screen of the runner must fit too (skipping moves through all items).
test("lesson: every step and the end screen fit the screen", async ({ page }) => {
  await page.addInitScript(NO_AUDIO);
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/src/pages/lesson/index.html?id=demo");
  await page.waitForSelector("[data-src='features/lesson/Segments.tsx']");
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(150);
    expect(await overflowing(page), `screen ${i}`).toEqual([]);
    if (await page.locator("[data-src='features/lesson/LessonEnd.tsx']").count()) break;
    const next = page.getByRole("button", { name: /^(كمّل|تخطّى، سيبه لبعدين|خلصت القصة)$/ }).first();
    if (await next.count()) await next.click();
    else await page.getByRole("button").filter({ hasText: /عرفتها|خلصت|فهمت|تمام|يلا/ }).first().click();
  }
  await expect(page.locator("[data-src='features/lesson/LessonEnd.tsx']")).toBeVisible();
  expect(errors).toEqual([]);
});
