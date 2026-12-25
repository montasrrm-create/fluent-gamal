// «قراءة»: a tap on any part of a unit shows its one meaning, on the page a learner opens.
import { expect, test, type Page } from "@playwright/test";
import { exampleArticle as a } from "../../server/modules/authoring/articleExample";
import { LEARNER, openAs, overflowing } from "./lib/page";

async function open(page: Page, address: string) {
  const errors = await openAs(page, null, "/404.html");
  const json = (body: unknown) => ({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  const card = { id: a.id, kind: "article", track: "cm", title: a.ar, level: a.lvl, minutes: a.min, tier: "free", sort: 1 };
  await page.route("**/api/content/catalog*", r => r.fulfill(json({ items: [card], tracks: [] })));
  await page.route(`**/api/content/item/${a.id}*`, r => r.fulfill(json({ id: a.id, kind: "article", tier: "free", status: "published", data: a })));
  await page.evaluate(s => localStorage.setItem("fluent_v1", s), JSON.stringify(LEARNER));
  await page.goto(address);
  return errors;
}
const word = (page: Page, text: string) => page.locator("article").getByRole("button", { name: text, exact: true });

test("read: a word, both halves of a phrasal verb, a whole sentence, then the end", async ({ page }) => {
  const errors = await open(page, `/read.html?id=${a.id}`), card = page.locator("[data-card]");
  await word(page, "duck").click();
  await expect(card).toContainText("بطة");
  for (const half of ["turns", "off"]) {
    await word(page, half).click();
    await expect(card).toContainText("turn off");
    await expect(word(page, "turns")).toHaveAttribute("aria-pressed", "true");
    await expect(word(page, "off")).toHaveAttribute("aria-pressed", "true");
  }
  await word(page, "cats").click();
  await expect(card).toContainText("It was raining cats and dogs");
  await expect(word(page, "dogs")).toHaveAttribute("aria-pressed", "true");
  expect(await overflowing(page)).toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "خلصت المقالة" }).click();
  await expect(page.getByRole("link", { name: "كل المقالات" })).toBeVisible();
  expect(await overflowing(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test("read: the list opens the article, and the topic shows it", async ({ page }) => {
  const errors = await open(page, "/read.html");
  await expect(page.getByRole("link", { name: a.ar })).toBeVisible();
  expect(await overflowing(page)).toEqual([]);
  await page.goto("/topics.html");
  await page.getByRole("button", { name: /الكلام الارتجالي/ }).click();
  await expect(page.getByRole("heading", { name: "قراءة" })).toBeVisible();
  await page.getByRole("link", { name: a.ar }).click();
  await expect(page.locator("article")).toContainText("Eight floors");
  expect(errors).toEqual([]);
});
