// Real-browser check: answers questions in the real app and fails if any question type ends without its explanation.
//   node scripts/audit-why.mjs [--shots dir] [--url https://host/]      (Chrome must be installed)
import http from "node:http";
import { readFileSync, existsSync, statSync, mkdirSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "../tools/bidi-kit/bin/bidi-audit.mjs";
import { loadBuiltins } from "./gen-builtin-ids.mjs";
const root = fileURLToPath(new URL("..", import.meta.url));
const arg = k => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : null; };
const shots = arg("shots"); if (shots) mkdirSync(shots, { recursive: true });
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
const server = http.createServer((q, r) => { const p = normalize(decodeURIComponent(new URL(q.url, "http://x").pathname)).replace(/^([/\\])+/, ""), f = join(root, p || "index.html");
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) return void r.writeHead(p.startsWith("api") ? 503 : 404).end();
  r.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream" }).end(readFileSync(f)); }).listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = arg("url") || `http://127.0.0.1:${server.address().port}/`;
const L = loadBuiltins().LESSONS.find(x => x.id === "hp-01");
const browser = await launch("chrome"); let bad = 0, n = 0;
const ok = (c, m) => { n++; if (!c) bad++; console.log(`${c ? "ok  " : "FAIL"} ${m}`); };
try {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" })).newPage();
  // real sound crashes headless Chrome on Windows at the first tap: silence it, the check is about text
  await page.addInitScript(() => { delete window.AudioContext; window.AudioContext = window.webkitAudioContext = undefined; HTMLMediaElement.prototype.play = () => Promise.resolve();
    if (window.speechSynthesis) { speechSynthesis.speak = u => setTimeout(() => u.onend && u.onend({}), 5); } });
  const errs = []; page.on("pageerror", e => errs.push(e.message));
  const shot = async (name, sel) => shots && (sel ? page.locator(sel).first().screenshot({ path: `${shots}/${name}.png` }) : page.screenshot({ path: `${shots}/${name}.png`, fullPage: true })).catch(() => {});
  const tap = l => l.evaluate(e => e.click());
  await page.goto(base + "lesson.html?id=hp-01"); await page.waitForSelector(".seg-b"); await page.waitForTimeout(500);
  await shot("1-lesson-start");
  const steps = await page.locator(".seg-b").count(), seen = new Set();
  for (let s = 0; s < steps; s++) {
    // answer everything on this step: the first option of each card (right or wrong), then "show me" where it exists
    const cards = page.locator("#main .card:visible, main .card:visible"), k = await cards.count();
    for (let i = 0; i < k; i++) {
      const c = cards.nth(i), opts = c.locator(".opt:visible, .chip:visible"), rev = c.locator("[data-help=show]:visible"), q = c.locator(".q");
      if (await q.count() === 0) continue;
      const kind = await c.locator(".built").count() ? "order" : await c.locator("textarea").count() ? "translate" : await c.locator(".gap").count() ? "gap" : "quiz";
      if (seen.has(kind + i % 2)) continue; seen.add(kind + i % 2);
      if (await rev.count() && (kind !== "gap" || i % 2)) await tap(rev.first());
      else if (await opts.count()) for (let t = 0; t < await opts.count() && !(await c.locator(".why").count()); t++) { await tap(opts.nth(t)); await page.waitForTimeout(80); }
      await page.waitForTimeout(250);
      const why = c.locator(".why"); ok(await why.count() === 1, `lesson ${kind} #${i}: explanation shown once (${(await why.count() ? await why.innerText() : "none").replace(/\s+/g, " ").slice(0, 60)})`);
      await why.first().scrollIntoViewIfNeeded().catch(() => {}); if (shots) await c.screenshot({ path: `${shots}/2-${kind}-${i}.png` }).catch(() => {});
    }
    if (s < steps - 1) { await page.click("#next").catch(() => {}); await page.waitForTimeout(250); }
  }
  ok(["gap", "quiz", "order", "translate"].every(t => [...seen].some(x => x.startsWith(t))), `lesson question types met: ${[...seen].join(" ")}`);
  await page.goto(base + "grammar.html?u=g-pp"); await page.waitForSelector(".rule"); await page.waitForTimeout(400); await shot("3-rule");
  await page.goto(base + "topics.html"); await page.waitForTimeout(600); await page.evaluate(() => document.querySelectorAll("[aria-expanded=false]").forEach(b => b.click())); await page.waitForTimeout(400); await shot("4-topics");
  ok(!errs.length, `no page errors ${errs.join(" | ")}`);
} finally { await browser.close(); server.close(); }
console.log(`${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
