// Visual-order audit of the REAL app in a real browser (Chrome): every page, every grammar unit, every screen
// of every lesson with its explanation opened,
// at phone and desktop widths. It measures where each Arabic/English character lands on screen (tools/bidi-kit) and fails on
// reversed English, detached punctuation, wrong alignment, Arabic inside a left-to-right box.
//   node scripts/audit-bidi.mjs [--url https://deployed-site/] [--widths 390,1280] [--only lessons|grammar|pages] [--shots dir] [--fail-on error|warn]
// Needs Chrome installed (no download). Serves dist/ itself (run `npm run build` first); no network.
import { launch, auditPage } from "../tools/bidi-kit/bin/bidi-audit.mjs";
import { serveDist } from "./lib/dist-server.mjs";
import { loadBuiltins } from "./lib/builtins.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, all) => x.startsWith("--") ? [...a, [x.slice(2), all[i + 1]]] : a, []));
const widths = (args.widths || "390,1280").split(",").map(Number), only = args.only || "all";
const site = args.url ? null : await serveDist();
const base = args.url ? args.url.replace(/\/?$/, "/") : site.base;

const { GRAMMAR, LESSONS } = loadBuiltins();
const GIVE_UP = /مش عارف|^وريني الإجابة$/, NEXT = /^(كمّل|التالي|تخطّى، سيبه لبعدين|خلصت القصة|فهمت|تخطّى القاعدة دلوقتي)$|عرفتها|خلصت|^تمام|^يلا/;
const button = (page, name) => page.getByRole("button", { name }).filter({ visible: true }).and(page.locator(":enabled")).first();
/** every screen of the lesson: as it opens, and again with the answer and its «ليه؟» shown */
const lessonSteps = async (page, audit) => {
  await page.locator("[data-src='features/lesson/Segments.tsx']").waitFor();
  for (let i = 1; i <= 120; i++) {
    await audit(`screen${i}`);
    if (await page.locator("[data-src='features/lesson/LessonEnd.tsx']").count()) return;
    if (await button(page, GIVE_UP).count()) { await button(page, GIVE_UP).click(); await page.waitForTimeout(80); await audit(`screen${i} answered`); }
    await button(page, NEXT).click({ timeout: 4000 });
    await page.waitForTimeout(80);
  }
  throw new Error("the lesson never ended");
};
const jobs = [];
if (only === "all" || only === "pages") for (const p of ["index.html", "topics.html", "grammar.html", "practice.html", "review.html", "profile.html", "start.html", "404.html"]) jobs.push({ t: p, expand: true });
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
} finally { await browser.close(); site?.close(); }
for (const r of bad) {
  console.log(`✗ ${r.target.replace(base, "")} [${r.label}] @${r.width}px${r.shot ? "  → " + r.shot : ""}`);
  for (const i of r.issues) console.log(`    ${i.severity === "error" ? "ERROR" : "warn "} ${i.type} in ${i.where}: ${JSON.stringify(i.text.slice(0, 80))}${i.detail ? " — " + i.detail : ""}`);
}
console.log(`\n${checks} checks (${jobs.length} pages × ${widths.length} widths, lessons stepped): ${errors} errors, ${warns} warnings`);
process.exit(errors || (args["fail-on"] === "warn" && warns) ? 1 : 0);
