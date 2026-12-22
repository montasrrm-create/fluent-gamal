#!/usr/bin/env node
// bidi-audit: opens pages in a REAL browser, measures where every Arabic/English character lands and reports what reads wrong.
//   node bin/bidi-audit.mjs <url | file.html> [more targets] [--widths 360,768,1280] [--shots dir] [--json out.json]
//        [--steps steps.mjs] [--wait ms] [--root "css selector"] [--expand 1] [--fail-on error|warn] [--browser chrome|msedge|path]
// --steps: a module that exports  default async function (page, audit)  — drive the page (click, type) and call
//          await audit("label") after every state you want checked (a lesson step, an opened menu, a dialog).
// Exit code 1 when an error (or a warn with --fail-on warn) is found, so it can gate CI.
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { resolve, dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createRequire } from "node:module";

const here = dirname(fileURLToPath(import.meta.url));
const AUDIT_JS = readFileSync(join(here, "..", "src", "audit-page.js"), "utf8");

async function loadPlaywright() {
  // the kit's own copy first, then whatever the project that runs it has installed (resolved from the current folder)
  const req = createRequire(join(process.cwd(), "package.json"));
  for (const spec of ["playwright-core", "playwright", "@playwright/test"]) {
    try { return await import(spec); } catch { /* next */ }
    try { return await import(pathToFileURL(req.resolve(spec)).href); } catch { /* next */ }
  }
  throw new Error("playwright-core not found: run `npm i -D playwright-core` in the project (no browser download is needed, the installed Chrome is used)");
}

export async function launch(browser = "chrome") {
  // Chrome's profile folder goes inside the kit, never on the system drive's temp
  const tmp = join(here, "..", "_tmp"); mkdirSync(tmp, { recursive: true }); process.env.TMP = process.env.TEMP = process.env.TMPDIR = tmp;
  const pw = await loadPlaywright(), chromium = (pw.chromium || pw.default.chromium);
  const opts = { headless: true };
  if (/[\\/]/.test(browser)) opts.executablePath = browser; else opts.channel = browser;
  try { return await chromium.launch(opts); }
  catch (e) { if (opts.channel === "chrome") return chromium.launch({ headless: true, channel: "msedge" }); throw e; }
}

const toUrl = t => /^[a-z]+:\/\//i.test(t) ? t : pathToFileURL(resolve(t)).href;

/** audit one page at one width; `steps` may call audit(label) for several states */
export async function auditPage(browser, target, { width = 1280, height = 900, wait = 600, root = null, steps = null, shots = null, expand = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  // speech synthesis / recognition can crash headless Chrome and has nothing to do with layout: silence both
  await page.addInitScript(() => {
    const noop = () => {};
    try { Object.defineProperty(window, "speechSynthesis", { value: { speak: noop, cancel: noop, pause: noop, resume: noop, getVoices: () => [], addEventListener: noop, removeEventListener: noop, speaking: false, pending: false, paused: false }, configurable: true }); } catch {}
    window.SpeechSynthesisUtterance = function (t) { this.text = t; };
    window.SpeechRecognition = window.webkitSpeechRecognition = undefined;
  });
  const results = [];
  const audit = async (label = "page") => {
    await page.addScriptTag({ content: AUDIT_JS }).catch(() => {});
    const report = await page.evaluate(sel => window.bidiAudit({ root: sel ? document.querySelector(sel) : undefined }), root);
    report.label = label; report.width = width; report.target = target;
    if (shots && report.issues.length) {
      mkdirSync(shots, { recursive: true });
      await page.evaluate(i => window.bidiAudit.mark(i), report.issues);
      const name = `${target.replace(/[^a-z0-9]+/gi, "_").slice(-60)}__${label.replace(/[^a-z0-9]+/gi, "_")}__${width}.png`;
      await page.screenshot({ path: join(shots, name), fullPage: true });
      report.shot = join(shots, name);
      await page.evaluate(() => document.querySelectorAll("[data-bidi-mark]").forEach(e => e.remove()));
    }
    results.push(report);
    return report;
  };
  try {
    await page.goto(toUrl(target), { waitUntil: "load", timeout: 45000 });
    await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(wait);
    if (expand) {   // open every accordion / <details> so hidden text is audited too
      await page.evaluate(() => { document.querySelectorAll("details").forEach(d => (d.open = true)); document.querySelectorAll("[aria-expanded=false]").forEach(b => b.click()); });
      await page.waitForTimeout(400);
    }
    if (steps) await steps(page, audit); else await audit("page");
  } finally { await ctx.close(); }
  return results;
}

function format(results) {
  const lines = []; let errors = 0, warns = 0;
  for (const r of results) {
    const e = r.issues.filter(i => i.severity === "error"), w = r.issues.filter(i => i.severity !== "error");
    errors += e.length; warns += w.length;
    lines.push(`${e.length ? "✗" : w.length ? "!" : "✓"} ${r.target} [${r.label}] @${r.width}px — ${r.audited} mixed blocks, ${e.length} errors, ${w.length} warnings${r.shot ? "  → " + r.shot : ""}`);
    r.issues.forEach((i, n) => lines.push(`   ${n + 1}. ${i.severity === "error" ? "ERROR" : "warn "} ${i.type} in ${i.where} (${i.dir}): ${JSON.stringify(i.text.slice(0, 90))}${i.detail ? " — " + i.detail : ""}`));
  }
  return { text: lines.join("\n"), errors, warns };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const argv = process.argv.slice(2), opt = { widths: "360,768,1280", wait: "600", "fail-on": "error", browser: "chrome" }, targets = [];
  for (let i = 0; i < argv.length; i++) { if (argv[i].startsWith("--")) opt[argv[i].slice(2)] = argv[++i]; else targets.push(argv[i]); }
  if (!targets.length) { console.error("usage: bidi-audit <url|file.html> [...] [--widths 360,768,1280] [--shots dir] [--json file] [--steps file.mjs] [--root sel] [--fail-on error|warn]"); process.exit(2); }
  const steps = opt.steps ? (await import(pathToFileURL(resolve(opt.steps)).href)).default : null;
  const browser = await launch(opt.browser), all = [];
  try {
    for (const t of targets) for (const w of opt.widths.split(",").map(Number))
      all.push(...await auditPage(browser, t, { width: w, wait: +opt.wait, root: opt.root || null, steps, expand: opt.expand === "1" || opt.expand === "true", shots: opt.shots || null }));
  } finally { await browser.close(); }
  const f = format(all);
  console.log(f.text + `\n\n${f.errors} errors, ${f.warns} warnings in ${all.length} checks`);
  if (opt.json) { writeFileSync(opt.json, JSON.stringify(all, null, 1)); console.log("json:", opt.json); }
  process.exit(f.errors || (opt["fail-on"] === "warn" && f.warns) ? 1 : 0);
}
