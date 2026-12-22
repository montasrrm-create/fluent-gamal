// Nothing may be wider than the screen, and no text may spill out of its box: every step type in the gallery, at
// every width. Two checks, because text can overflow a box that itself stays in place:
//   1. an element reaching past the screen edge
//   2. an element whose content is wider than the element (scrollWidth > clientWidth) without scrolling on purpose
// A failure names the source file (data-src) and the text.
import { test, expect, type Page } from "@playwright/test";

async function overflowing(page: Page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth, out: string[] = [];
    const scrolls = (el: Element) => /auto|scroll|hidden|clip/.test(getComputedStyle(el).overflowX);
    for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const pastEdge = r.right > W + 1 || r.left < -1;
      const spills = el.scrollWidth > el.clientWidth + 1 && !scrolls(el) && el.clientWidth > 0;
      if (!pastEdge && !spills) continue;
      const owner = el.closest<HTMLElement>("[data-src]")?.dataset.src ?? "?";
      const what = pastEdge ? `past the edge [${Math.round(r.left)}..${Math.round(r.right)} of ${W}]` : `content ${el.scrollWidth}px in a ${el.clientWidth}px box`;
      out.push(`${owner} <${el.tagName.toLowerCase()}> ${what} "${(el.textContent ?? "").trim().slice(0, 60)}"`);
    }
    return out;
  });
}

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
// Layout only: no sound, no microphone. The device APIs are removed before the page loads, so the services take their
// "this device can't" path (which must not break the screen either). Real audio in headless Chrome crashed the browser.
const NO_AUDIO = () => {
  for (const k of ["speechSynthesis", "SpeechSynthesisUtterance", "AudioContext", "webkitAudioContext", "SpeechRecognition", "webkitSpeechRecognition"]) {
    Object.defineProperty(window, k, { value: undefined, configurable: true });
  }
  HTMLMediaElement.prototype.play = () => Promise.reject(new Error("no audio in tests"));
};

test("lesson: every step and the end screen fit the screen", async ({ page }) => {
  await page.addInitScript(NO_AUDIO);
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/src/pages/lesson/index.html?id=demo");
  await page.waitForSelector("[data-src='features/lesson/LessonRunner.tsx'] [data-src]");
  for (let i = 0; i < 60; i++) {
    await page.waitForTimeout(150);
    expect(await overflowing(page), `screen ${i}`).toEqual([]);
    if (await page.locator("[data-src='features/lesson/LessonEnd.tsx']").count()) break;
    const next = page.getByRole("button", { name: /^(كمّل|تخطّى، سيبه لبعدين|خلصت القصة)$/ }).first();
    if (await next.count()) await next.click();
    else await page.getByRole("button").filter({ hasText: /عرفتها|خلصت/ }).first().click();
  }
  await expect(page.locator("[data-src='features/lesson/LessonEnd.tsx']")).toBeVisible();
  expect(errors).toEqual([]);
});
