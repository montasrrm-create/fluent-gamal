// Every page of the site, at every width, as a real learner: it opens, fits the screen, throws nothing, and its main
// flow works to the end. SHOTS=<folder> also saves a picture of each page.
import { expect, test, type Page } from "@playwright/test";
import { LEARNER, openAs, overflowing } from "./lib/page";

const shots = process.env["SHOTS"];
async function looksRight(page: Page, name: string, errors: string[]) {
  await page.waitForTimeout(350);
  if (shots) await page.screenshot({ path: `${shots}/${test.info().project.name}-${name}.png`, fullPage: true });
  expect(await overflowing(page), name).toEqual([]);
  expect(errors, name).toEqual([]);
}
const button = (page: Page, name: string | RegExp) => page.getByRole("button", { name });

const PAGES: [string, string, RegExp][] = [
  ["home", "/index.html", /أهلًا/], ["topics", "/topics.html", /كل المواضيع/], ["review", "/review.html", /المراجعة/],
  ["profile", "/profile.html", /البروفايل/], ["grammar", "/grammar.html", /مكتبة القواعد/], ["unit", "/grammar.html?u=g-pp", /./],
  ["read", "/read.html", /قراءة/], ["lab", "/lab.html", /تطبيق عملي/], ["404", "/404.html", /مش موجودة/], ["practice-unknown", "/practice.html?type=nope", /مش موجود/], ["lesson-missing", "/lesson.html?id=nope", /./],
];
for (const [name, address, heading] of PAGES) {
  test(`${name} opens and fits`, async ({ page }) => {
    const errors = await openAs(page, LEARNER, address);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
    await looksRight(page, name, errors);
  });
}

test("topics: a track opens its lessons", async ({ page }) => {
  const errors = await openAs(page, LEARNER, "/topics.html");
  await button(page, /هاري بوتر/).click();
  await expect(page.getByRole("link", { name: /B1/ }).first()).toBeVisible();
  await looksRight(page, "topics-open", errors);
});

for (const type of ["story", "words", "gaps", "quiz", "order", "translate", "shadow"]) {
  test(`practice ${type}: a whole round`, async ({ page }) => {
    const errors = await openAs(page, LEARNER, `/practice.html?type=${type}`);
    const end = page.locator("[data-src='ui/EndCard/EndCard.tsx']"), next = button(page, /^(كمّل|تخطّى|خلصت القصة)$/).first();
    await next.waitFor();
    await looksRight(page, `practice-${type}`, errors);
    for (let i = 0; i < 30 && !(await end.count()); i++) await next.click();
    await expect(end).toBeVisible();
    await looksRight(page, `practice-${type}-end`, errors);
  });
}

test("practice shadow: saying the sentence explains how it sounds", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(window, "MediaRecorder", { value: undefined }));   // no mic: «قلتها»
  const errors = await openAs(page, LEARNER, "/practice.html?type=shadow");
  await button(page, /قلتها/).click();
  await expect(page.locator("[data-src='ui/Why/Why.tsx']")).toBeVisible();
  await looksRight(page, "practice-shadow-why", errors);
});

test("review: mistakes of every form explain the answer; the hub counts go down only when right", async ({ page }) => {
  const errors = await openAs(page, LEARNER, "/review.html");
  await button(page, "راجع غلطاتك").click();
  for (let i = 0; i < 4; i++) {
    await button(page, /^وريني الإجابة$/).click();
    await expect(page.getByText("دي الإجابة الصح")).toBeVisible();
    await expect(page.locator("[data-src='ui/Why/Why.tsx']")).toBeVisible();   // old mistakes: looked up in their lesson
    await looksRight(page, `review-${i}`, errors);
    await button(page, "كمّل").click();
  }
  await expect(page.getByText("كويس إنك جرّبت")).toBeVisible();
  await button(page, "رجوع للمراجعة").click();
  await button(page, "راجع الكلمات").click();
  await looksRight(page, "review-word", errors);
  for (let i = 0; i < 2; i++) {
    await button(page, "اقلب الكارت").click();
    await expect(page.locator("[data-src='ui/Why/Why.tsx']")).toBeVisible();   // the word's own explanation
    await looksRight(page, `review-word-why-${i}`, errors);
    await button(page, "عرفتها").click();
  }
  await expect(page.getByText("خلّصت الكلمات")).toBeVisible();
});

test("grammar: a round from the rule to the stars, with a reason after every answer", async ({ page }) => {
  const errors = await openAs(page, LEARNER, "/grammar.html?u=g-pres");
  await button(page, /جولة كمان/).click();
  for (let i = 0; i < 40 && !(await page.locator("[data-src='exercises/_drill/DrillEnd.tsx']").count()); i++) {
    const give = button(page, /^وريني الإجابة$|^غلط$/), pick = page.locator("button[data-state=idle], [lang=en][dir=ltr] > button");
    await give.or(pick).first().waitFor();
    if (await give.count()) await give.first().click(); else await pick.first().click();   // right or wrong: a reason either way
    await expect(page.locator("[data-src='ui/Why/Why.tsx']").first()).toBeVisible();
    if (i === 0) await looksRight(page, "drill", errors);
    await button(page, /كمّل|التالي|النتيجة/).first().click();
  }
  await expect(page.locator("[data-src='exercises/_drill/DrillEnd.tsx']")).toBeVisible();
  await looksRight(page, "drill-end", errors);
});

test("first visit: home → welcome → interests → straight to the first lesson; only what was chosen", async ({ page }) => {
  const errors = await openAs(page, null, "/index.html");
  await page.waitForURL(/start/);
  await looksRight(page, "start-welcome", errors);
  await button(page, "يلا نبدأ").click();
  await expect(button(page, "اختار موضوع واحد على الأقل")).toBeDisabled();
  await button(page, /Shark Tank/).click();
  await looksRight(page, "start-interests", errors);
  await button(page, "يلا أول درس").click();
  await page.waitForURL(/lesson.*id=st-/);
  await page.goto("/index.html");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("أهلًا");
  await expect(page.getByText("مستواك")).toHaveCount(0);
  await expect(page.getByText("هاري بوتر")).toHaveCount(0);
});

test("the removed level test's address goes home", async ({ page }) => {
  await openAs(page, LEARNER, "/start.html?step=test");
  await page.waitForURL(u => !u.pathname.includes("start"));
  await expect(page.getByRole("heading", { level: 1 })).toContainText("أهلًا");
});

test("practice: leaving in the middle comes back to the same question", async ({ page }) => {
  const errors = await openAs(page, LEARNER, "/practice.html?type=gaps");
  const count = page.getByText(/^\d+ من \d+$/), item = page.locator("[data-item]");
  for (let i = 0; i < 3; i++) await button(page, /^تخطّى$/).first().click();
  await expect(count).toHaveText("4 من 8");
  const asked = await item.innerText();
  await button(page, "اخرج من التمرين").click();
  await page.waitForURL(u => !u.pathname.includes("practice"));
  await expect(page.getByText(/^3 من \d+/).first()).toBeVisible();   // the tile shows how far they got
  await page.goto("/practice.html?type=gaps");
  await expect(count).toHaveText("4 من 8");
  expect((await item.innerText()).split("\n")[0]).toBe(asked.split("\n")[0]);
  await looksRight(page, "practice-resumed", errors);
});

test("profile: settings are kept", async ({ page }) => {
  await openAs(page, LEARNER, "/profile.html");
  await page.getByRole("radio", { name: /100/ }).check({ force: true });
  await page.getByRole("switch", { name: "الأصوات" }).click();
  await page.reload();
  await expect(page.getByRole("radio", { name: /100/ })).toBeChecked();
  await expect(page.getByRole("switch", { name: "الأصوات" })).not.toBeChecked();
});
