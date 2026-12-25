// آخر تحديث: 2026-12-25
// One page (and each state its steps open) through the layout check of tests/e2e/lib/layout.ts. Same shape of result as
// the direction audit's auditPage, so scripts/audit-bidi.mjs --check layout walks every screen with it.
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { layoutProblems } from "../../tests/e2e/lib/layout.ts";
import { LEARNER, NO_AUDIO } from "../../tests/e2e/lib/page.ts";

export async function layoutPage(browser, target, { width = 390, steps = null, shots = null } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 700 ? 780 : 900 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(), seen = new Set(), results = [];
  await page.addInitScript(NO_AUDIO);
  await page.addInitScript(s => { if (!localStorage.getItem("fluent_v1")) localStorage.setItem("fluent_v1", s); }, JSON.stringify(LEARNER));
  const audit = async (label = "page") => {
    await page.waitForTimeout(350);                                    // a card or a toast that slides in has arrived
    const found = (await page.evaluate(layoutProblems)).filter(p => !seen.has(p));
    found.forEach(p => seen.add(p));
    const report = { target, label, width, issues: found.map(p => ({ type: p.split(":")[0], severity: "error", text: p.slice(p.indexOf(":") + 2), where: "page", dir: "" })) };
    if (shots && (found.length || (process.env["SHOOT"] && new RegExp(process.env["SHOOT"]).test(`${target} ${label} ${width}`)))) {
      mkdirSync(shots, { recursive: true });
      report.shot = join(shots, `${target.replace(/[^a-z0-9]+/gi, "_").slice(-50)}__${label.replace(/[^a-z0-9]+/gi, "_")}__${width}.png`);
      await page.screenshot({ path: report.shot });
    }
    results.push(report);
  };
  try {
    await page.goto(target, { waitUntil: "load", timeout: 45000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    if (steps) await steps(page, audit); else await audit();
  } finally { await ctx.close(); }
  return results;
}
