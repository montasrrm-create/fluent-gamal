// Visual-order audit of the REAL app in a real browser (Chrome): every page, every grammar unit, every step of every lesson,
// at phone and desktop widths. It measures where each Arabic/English character lands on screen (tools/bidi-kit) and fails on
// reversed English, detached punctuation, wrong alignment, Arabic inside a left-to-right box.
//   node scripts/audit-bidi.mjs [--url https://deployed-site/] [--widths 390,1280] [--only lessons|grammar|pages] [--shots dir] [--fail-on error|warn]
// Needs Chrome installed (no download). Uses a local static server; no network.
import http from "node:http";
import { readFileSync, existsSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { launch, auditPage } from "../tools/bidi-kit/bin/bidi-audit.mjs";
import { loadBuiltins } from "./gen-builtin-ids.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, all) => x.startsWith("--") ? [...a, [x.slice(2), all[i + 1]]] : a, []));
const widths = (args.widths || "390,1280").split(",").map(Number), only = args.only || "all";
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".webmanifest": "application/json", ".png": "image/png" };
const server = http.createServer((req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  const f = join(root, p || "index.html");
  if (!f.startsWith(root) || !existsSync(f) || statSync(f).isDirectory()) { res.writeHead(f.startsWith(root) && p.startsWith("api/") ? 503 : 404).end(); return; }
  res.writeHead(200, { "content-type": MIME[extname(f)] || "application/octet-stream" }).end(readFileSync(f));
}).listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = args.url ? args.url.replace(/\/?$/, "/") : `http://127.0.0.1:${server.address().port}/`;

const { GRAMMAR, LESSONS } = loadBuiltins();
const lessonSteps = async (page, audit) => {                  // walk every step of the lesson, audit each
  const n = await page.locator(".seg-b").count();
  for (let i = 0; i < n; i++) { await audit(`step${i + 1}`); if (i < n - 1) { await page.click("#next").catch(() => {}); await page.waitForTimeout(250); } }
};
const jobs = [];
if (only === "all" || only === "pages") for (const p of ["index.html", "topics.html", "grammar.html", "practice.html", "review.html", "profile.html", "start.html"]) jobs.push({ t: p, expand: true });
if (only === "all" || only === "grammar") for (const g of GRAMMAR) jobs.push({ t: `grammar.html?u=${g.id}` });
if (only === "all" || only === "lessons") for (const l of LESSONS) jobs.push({ t: `lesson.html?id=${l.id}`, steps: lessonSteps });

const browser = await launch(args.browser || "chrome");
let errors = 0, warns = 0, checks = 0;
const bad = [];
try {
  for (const j of jobs) for (const w of widths) {
    let res;
    try { res = await auditPage(browser, base + j.t, { width: w, steps: j.steps, expand: !!j.expand, shots: args.shots || null }); }
    catch (e) { res = [{ target: base + j.t, label: "crash", width: w, issues: [{ type: "audit-crash", severity: "error", text: String(e.message).split("\n")[0], where: "page", dir: "" }] }]; }
    for (const r of res) {
      checks++;
      const e = r.issues.filter(i => i.severity === "error"), wr = r.issues.length - e.length;
      errors += e.length; warns += wr;
      if (r.issues.length) bad.push(r);
    }
  }
} finally { await browser.close(); server.close(); }
for (const r of bad) {
  console.log(`✗ ${r.target.replace(base, "")} [${r.label}] @${r.width}px${r.shot ? "  → " + r.shot : ""}`);
  for (const i of r.issues) console.log(`    ${i.severity === "error" ? "ERROR" : "warn "} ${i.type} in ${i.where}: ${JSON.stringify(i.text.slice(0, 80))}${i.detail ? " — " + i.detail : ""}`);
}
console.log(`\n${checks} checks (${jobs.length} pages × ${widths.length} widths, lessons stepped): ${errors} errors, ${warns} warnings`);
process.exit(errors || (args["fail-on"] === "warn" && warns) ? 1 : 0);
