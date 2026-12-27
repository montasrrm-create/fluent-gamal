// Bit Skills (docs/decisions/0010): a finished track becomes a skill in the profile, and an account gets an English certificate.
import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { layoutProblems } from "./lib/layout";
import { LEARNER, openAs } from "./lib/page";

const ST_LESSONS = ["st-01", "st-02", "st-03", "st-04", "st-05", "st-06"];
const ST_UNITS = ["g-pp", "g-since", "g-fut", "g-if1", "g-if2", "g-rep", "g-quant"];
/** a learner who finished everything of «Shark Tank» (the uploaded content is offline in these tests) */
const FINISHED = { ...LEARNER, done: Object.fromEntries(ST_LESSONS.map((id, i) => [id, { date: `2026-12-1${i}`, xp: 40 }])),
  gram: Object.fromEntries(ST_UNITS.map(u => [u, { rounds: 1, best: 9 }])) };

/** a signed-in learner as the page sees one while Firebase loads (it never loads here) */
async function signedIn(page: Page, name: string) {
  await page.route(/\.vite\/deps\/firebase_/, r => r.abort());
  await page.addInitScript(n => localStorage.setItem("fv-acct", JSON.stringify({ user: { uid: "u1", displayName: n, email: "l@example.com", photoURL: "" } })), name);
}

test("a finished track is an earned skill, and a guest is asked to sign in for the certificate", async ({ page }) => {
  const errors = await openAs(page, FINISHED, "/profile.html#skills");
  const card = page.locator("#skills");
  await expect(card).toContainText("Shark Tank Business English");
  await expect(card).toContainText("مهارة واحدة");
  await expect(card.getByRole("button", { name: /سجّل دخول عشان تنزّل شهادتك/ })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("fluent_v1") ?? "{}").cel["skill-st"])).toBe("2026-12-15");
  expect(await page.evaluate(layoutProblems)).toEqual([]);
  expect(errors).toEqual([]);
});

for (const name of ["جمال أحمد", "Gamal Ahmed"]) {
  test(`the certificate: English, the earned skills, the name as written (${name})`, async ({ page }) => {
    await signedIn(page, name);
    const errors = await openAs(page, FINISHED, "/profile.html#skills");
    await page.locator("#skills").getByRole("link", { name: /شهادتك PDF/ }).click();
    const sheet = page.locator("article[aria-label=Certificate]");
    await expect(sheet).toContainText("Certificate of Bit Skills", { ignoreCase: true });
    await expect(sheet).toContainText(name);
    await expect(sheet).toContainText("Shark Tank Business English");
    await expect(sheet).toContainText("Earned December 15, 2026");
    await expect(sheet).toHaveAttribute("dir", "ltr");
    await expect(sheet.locator("p", { hasText: name })).toHaveAttribute("dir", /[A-Za-z]/.test(name) ? "ltr" : "rtl");
    // «نزّل PDF»: a real PDF file, downloaded at once (docs/decisions/0011)
    const [file] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: /نزّل PDF/ }).click()]);
    expect(file.suggestedFilename()).toMatch(/^FluentVibes-Certificate-.+\.pdf$/);
    expect(readFileSync(await file.path()).subarray(0, 5).toString()).toBe("%PDF-");
    const field = page.getByRole("textbox");
    await field.fill("Mona Adel");
    await expect(sheet).toContainText("Mona Adel");
    await expect(field).toHaveAttribute("dir", "ltr");
    expect(await page.evaluate(layoutProblems)).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test("no certificate before the first skill", async ({ page }) => {
  await signedIn(page, "Gamal");
  await openAs(page, LEARNER, "/certificate.html");
  await expect(page.getByText("لسه مفيش مهارة اتحققت")).toBeVisible();
  await expect(page.locator("article[aria-label=Certificate]")).toHaveCount(0);
});

test("«كل المواضيع» counts every kind in a track, like its skill, and lists its rules", async ({ page }) => {
  const errors = await openAs(page, FINISHED, "/topics.html");
  const row = page.getByRole("button", { name: /Shark Tank والبيزنس/ });
  await expect(row).toContainText("6 من 6 دروس");
  await expect(row).toContainText("7 من 7 قواعد");
  await row.click();
  await expect(page.getByRole("heading", { name: "قواعد" })).toBeVisible();
  await expect(page.locator("a[href='grammar.html?u=g-pp']")).toBeVisible();
  await expect(page.locator("body")).not.toContainText("0 من 0");
  expect(await page.evaluate(layoutProblems)).toEqual([]);
  expect(errors).toEqual([]);
});
