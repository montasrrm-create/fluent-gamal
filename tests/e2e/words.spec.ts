// Tapping a word in a story: its meaning floats over the page, the text itself never moves, and no line sits under a
// word. (2026-12: a tap used to push the sentence, write the Arabic inside the English and underline the words.)
import { expect, test, type Page } from "@playwright/test";
import { LEARNER, openAs } from "./lib/page";

const WORDS = "article [role=button]";
/** where every piece of the story is on the screen */
const places = (page: Page) => page.evaluate(() => JSON.stringify([scrollY, ...[...document.querySelectorAll("article, article *")].map(e => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })]));

for (const lesson of ["hp-01", "st-01"]) {
  test(`${lesson}: tapping words moves nothing and hides none of them`, async ({ page }) => {
    const errors = await openAs(page, LEARNER, `/lesson.html?id=${lesson}`);
    const words = page.locator(WORDS);
    await words.first().waitFor();
    await page.evaluate(() => document.fonts.ready);
    const before = await places(page), n = await words.count();
    expect(n).toBeGreaterThan(3);
    for (let i = 0; i < n; i++) {
      const word = words.nth(i);
      await word.evaluate((e: HTMLElement) => { e.click(); });
      expect(await places(page), `word ${i}`).toBe(before);
      const seen = await word.evaluate(e => {
        const w = e.getBoundingClientRect(), c = document.querySelector("[data-card]")?.getBoundingClientRect(), s = getComputedStyle(e);
        return { card: c !== undefined, covered: c !== undefined && w.bottom > c.top && w.top < c.bottom, line: s.textDecorationLine, border: s.borderBottomWidth };
      });
      expect(seen, `word ${i}`).toEqual({ card: true, covered: false, line: "none", border: "0px" });
    }
    await page.mouse.click(4, 300);                                  // the empty edge of the page
    await expect(page.locator("[data-card]")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}
