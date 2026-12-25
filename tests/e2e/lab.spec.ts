// «تطبيق عملي»: a whole lab as a learner does it: wrong answers, right ones, leaving in the middle, and the end.
import { readFileSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { exampleLab } from "../../server/modules/authoring/labExample";
import { rightAnswer } from "../../src/exercises/_lab/shared/grade";
import type { Lab, Question, Step } from "../../src/exercises/_lab/shared/types";
import { LEARNER, openAs, overflowing } from "./lib/page";

const content = (id: string) => JSON.parse(readFileSync(`content/labs/${id}.json`, "utf8")) as Lab;
const LABS = [exampleLab as Lab, ...["ai-lab01", "ai-lab02", "ai-lab03"].map(content)];
const SHOTS = process.env["LAB_SHOTS"];

async function open(page: Page, address: string) {
  const errors = await openAs(page, null, "/404.html");
  const json = (body: unknown) => ({ status: 200, contentType: "application/json", body: JSON.stringify(body) });
  const items = LABS.map((l, i) => ({ id: l.id, kind: "lab", track: "ai", title: l.ar, level: l.lvl, minutes: l.min, tier: "free", sort: i }));
  await page.route("**/api/content/catalog*", r => r.fulfill(json({ items, tracks: [] })));
  for (const l of LABS) await page.route(`**/api/content/item/${l.id}*`, r => r.fulfill(json({ id: l.id, kind: "lab", tier: "free", status: "published", data: l })));
  await page.evaluate(s => localStorage.setItem("fluent_v1", s), JSON.stringify(LEARNER));
  await page.goto(address);
  return errors;
}
const card = (page: Page, q: Question): Locator => page.getByRole("region", { name: q.q, exact: true });
const check = (c: Locator) => c.getByRole("button", { name: /راجع إجابتي|افحص تاني/ }).click();
const shot = async (page: Page, name: string) => {
  if (!SHOTS) return;
  await page.waitForTimeout(2500);                                   // the points that flew by are gone
  const party = page.getByRole("dialog");                             // the daily goal was reached: close it as a learner does
  while (await party.isVisible()) { await party.getByRole("button").first().click(); await page.waitForTimeout(400); }
  await page.evaluate(() => { scrollTo(0, 0); });
  await page.screenshot({ path: `${SHOTS}/${test.info().project.name}-${name}.png`, fullPage: true });
};

/** answers the question the way the author meant */
async function solve(c: Locator, q: Question) {
  const right = rightAnswer(q);
  if (q.type === "choice") {
    for (const i of right as number[]) await c.getByRole("button", { name: q.options[i]?.text ?? "", exact: true }).click();
    if ((right as number[]).length > 1) await check(c);
    return;
  }
  if (q.type === "fields") for (const [i, text] of (right as string[]).entries()) await c.getByRole("textbox").nth(i).fill(text);
  else if (q.type === "write") await c.getByRole("textbox").fill(q.model);
  else for (const text of q.type === "match" ? q.pairs.map(p => p.right) : q.items) await c.getByRole("group", { name: "الكروت" }).getByRole("button", { name: text, exact: true }).first().click();
  await check(c);
}
async function solveStep(page: Page, lab: Lab, at: number) {
  for (const q of lab.steps[at]?.questions ?? []) await solve(card(page, q), q);
}
const next = (page: Page) => page.getByRole("button", { name: /الخطوة اللي بعدها|شوف نتيجتك/ });

for (const lab of LABS) {
  test(`lab ${lab.id}: every step can be solved, and it ends with a full score`, async ({ page }) => {
    const errors = await open(page, `/lab.html?id=${lab.id}`);
    for (const [i, step] of lab.steps.entries()) {
      await expect(page.getByRole("heading", { name: step.title })).toBeVisible();
      await expect(next(page)).toHaveCount(0);
      expect(await overflowing(page)).toEqual([]);
      await solveStep(page, lab, i);
      expect(await overflowing(page)).toEqual([]);
      if (lab.id === "ai-lab02") await shot(page, `step${i + 1}`);
      await next(page).click();
    }
    await expect(page.getByText("الدرجة 100%")).toBeVisible();
    expect(await overflowing(page)).toEqual([]);
    if (lab.id === "ai-lab02") await shot(page, "end");
    await page.getByRole("link", { name: "كل التطبيقات العملية" }).click();
    await expect(page.getByText("أحسن درجة 100%")).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("lab: a wrong answer says why, and leaving in the middle loses nothing", async ({ page }) => {
  const lab = content("ai-lab01"), address = `/lab.html?id=${lab.id}`, errors = await open(page, address);
  const [understand, search] = lab.steps as [Step, Step], [first, second] = understand.questions as [Question, Question], find = search.questions[1] as Question;
  await card(page, first).getByRole("button", { name: "The customer cannot remove the plugin from the site." }).click();
  await expect(card(page, first)).toContainText("المشكلة في اللي فضل بعده");
  await expect(next(page)).toHaveCount(0);
  await shot(page, "wrong-choice");
  await solve(card(page, first), first);
  await solve(card(page, second), second);
  await next(page).click();
  const fields = card(page, find);
  await fields.getByRole("textbox").nth(0).fill("Plugin Security");
  await fields.getByRole("textbox").nth(1).fill("Uninstall Methods");
  await check(fields);
  await expect(fields).toContainText("جزء صح");
  await expect(fields).toContainText("اللي قبله على طول");
  await shot(page, "wrong-fields");
  await page.goto("/lab.html");
  await expect(page.getByText("كمّل من الخطوة 2")).toBeVisible();
  await shot(page, "hub");
  await page.goto(address);
  await expect(page.getByRole("heading", { name: search.title })).toBeVisible();
  await expect(card(page, find).getByRole("textbox").nth(0)).toHaveValue("Plugin Security");
  await expect(card(page, find)).toContainText("اللي قبله على طول");
  await shot(page, "resumed");
  await page.getByRole("button", { name: understand.title }).click();
  await expect(card(page, first)).toContainText("صح من تاني محاولة");
  expect(errors).toEqual([]);
});

test("lab: writing names what is missing, keeps the draft, and can be improved", async ({ page }) => {
  const lab = exampleLab as Lab, errors = await open(page, `/lab.html?id=${lab.id}`);
  for (const i of [0, 1]) { await solveStep(page, lab, i); await next(page).click(); }
  const q = lab.steps[2]?.questions[0];
  if (q?.type !== "write") throw new Error("the example changed: fix this test");
  const box = () => card(page, q).getByRole("textbox");
  await box().fill("I will use a function.");
  await check(card(page, q));
  await expect(card(page, q)).toContainText("لسه بدري على الفحص");
  await box().fill("I will use wp_trim_words() to make every summary on the blog page look good, and the customer will be happy with it.");
  await check(card(page, q));
  await expect(card(page, q)).toContainText("كام كلمة في الكارت؟");
  await expect(card(page, q)).toContainText("مابيفهمش المعنى");
  await shot(page, "write-missing");
  await box().fill("A new draft that was never checked");
  await page.waitForTimeout(600);
  await page.reload();
  await expect(box()).toHaveValue("A new draft that was never checked");
  await box().fill(q.model);
  await check(card(page, q));
  await expect(card(page, q)).toContainText("إجابة نموذجية");
  await next(page).click();
  await expect(page.getByText(/الدرجة \d+%/)).toBeVisible();
  await page.getByRole("button", { name: "حلّه من الأول" }).click();
  await expect(page.getByRole("heading", { name: lab.steps[0]?.title ?? "" })).toBeVisible();
  await expect(next(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("lab: the home page and the topic lead to it", async ({ page }) => {
  const errors = await open(page, "/index.html"), first = LABS[1] as Lab;
  await page.getByRole("link", { name: /تطبيق عملي/ }).click();
  await expect(page.getByRole("link", { name: first.ar })).toBeVisible();
  expect(await overflowing(page)).toEqual([]);
  await page.goto("/topics.html");
  await page.getByRole("button", { name: /البرمجة/ }).first().click();
  await expect(page.getByRole("heading", { name: "تطبيق عملي" })).toBeVisible();
  await page.getByRole("link", { name: first.ar }).click();
  await expect(page.getByRole("heading", { name: first.ar })).toBeVisible();
  expect(errors).toEqual([]);
});
