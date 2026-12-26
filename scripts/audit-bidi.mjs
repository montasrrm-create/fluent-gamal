// Visual-order audit of the REAL app in a real browser (Chrome): every page, every grammar unit, every screen
// of every lesson with its explanation opened,
// at phone and desktop widths. It measures where each Arabic/English character lands on screen (tools/bidi-kit) and fails on
// reversed English, detached punctuation, wrong alignment, Arabic inside a left-to-right box.
// With --check layout it walks the same screens through the layout check instead (tests/e2e/lib/layout.ts): things drawn
// over each other, hidden under a bar, or touching an edge (npm run audit:layout).
//   node scripts/audit-bidi.mjs [--check layout] [--url https://deployed-site/] [--widths 390,1280] [--only lessons|uploads|grammar|pages] [--uploads folder] [--match regexp] [--jobs 4] [--shots dir] [--fail-on error|warn]
// Needs Chrome installed (no download). Serves dist/ itself (run `npm run build` first); no network.
import { readdirSync, readFileSync } from "node:fs";
import { exampleArticle, exampleLab, normalizeContent } from "./lib/server.mjs";
import { launch, auditPage } from "../tools/bidi-kit/bin/bidi-audit.mjs";
import { serveDist } from "./lib/dist-server.mjs";
import { layoutPage } from "./lib/layout-page.mjs";
import { loadBuiltins } from "./lib/builtins.mjs";

const args = Object.fromEntries(process.argv.slice(2).reduce((a, x, i, all) => x.startsWith("--") ? [...a, [x.slice(2), all[i + 1]]] : a, []));
const widths = (args.widths || "390,1280").split(",").map(Number), only = args.only || "all";
// uploaded lessons: one full of text traps (scripts/fixtures), as the server stores and serves it, and any others in --uploads <folder>
const uploads = [JSON.parse(readFileSync(new URL("fixtures/tricky-lesson.json", import.meta.url), "utf8")),
  ...(args.uploads ? readdirSync(args.uploads).filter(f => /^[a-z]+-p.*\.json$/.test(f)).map(f => JSON.parse(readFileSync(`${args.uploads}/${f}`, "utf8"))).filter(x => x.kind === "lesson").map(x => x.data) : [])]
  .map(l => normalizeContent(l).data);
const api = Object.fromEntries(uploads.map(l => [`/api/content/item/${l.id}`, { id: l.id, kind: "lesson", tier: "free", status: "published", data: l }]));
api["/api/content/catalog"] = { items: uploads.map(l => ({ id: l.id, kind: "lesson", track: l.id.split("-")[0], title: l.ar, level: l.lvl, minutes: l.min, tier: "free", sort: 1 })), tracks: [] };
// a reading article: the guide's example
const ARTICLE = normalizeContent(exampleArticle).data;
api[`/api/content/item/${ARTICLE.id}`] = { id: ARTICLE.id, kind: "article", tier: "free", status: "published", data: ARTICLE };
api["/api/content/catalog"].items.push({ id: ARTICLE.id, kind: "article", track: "cm", title: ARTICLE.ar, level: ARTICLE.lvl, minutes: ARTICLE.min, tier: "free", sort: 1 });
// labs: the guide's example and the ones in content/labs
const LABS = [exampleLab, ...readdirSync(new URL("../content/labs/", import.meta.url)).filter(f => f.endsWith(".json")).map(f => JSON.parse(readFileSync(new URL(`../content/labs/${f}`, import.meta.url), "utf8")))].map(l => normalizeContent(l).data);
for (const l of LABS) {
  api[`/api/content/item/${l.id}`] = { id: l.id, kind: "lab", tier: "free", status: "published", data: l };
  api["/api/content/catalog"].items.push({ id: l.id, kind: "lab", track: "ai", title: l.ar, level: l.lvl, minutes: l.min, tier: "free", sort: 1 });
}
/** every step, asked and then with its answers and explanations shown, and the end */
const labSteps = async (page, audit) => {
  for (let step = 1; step <= 12; step++) {
    await page.locator("[data-lab-question]").first().waitFor();
    await audit(`step ${step}`);
    for (let show = page.getByRole("button", { name: /^وريني/ }); await show.count();) await show.first().click();
    await audit(`step ${step} answered`);
    const next = page.getByRole("button", { name: /الخطوة اللي بعدها|شوف نتيجتك/ }), last = /نتيجتك/.test(await next.innerText());
    await next.click();
    await page.waitForTimeout(80);
    if (last) { await audit("end"); return; }
  }
  throw new Error("the lab never ended");
};
/** the text, the card of a word, of a split verb and of a sentence, then the end */
const articleSteps = async (page, audit) => {
  await page.locator("article").waitFor();
  await audit("text");
  for (const w of ["duck", "turns", "cats"]) { await page.locator("article").getByRole("button", { name: w, exact: true }).click(); await page.waitForTimeout(80); await audit(`card ${w}`); }
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "خلصت المقالة" }).click();
  await page.waitForTimeout(80);
  await audit("end");
};
const site = args.url ? null : await serveDist({ api });
const base = args.url ? args.url.replace(/\/?$/, "/") : site.base;

const { GRAMMAR, LESSONS } = loadBuiltins();
const GIVE_UP = /مش عارف|^وريني الإجابة$/, NEXT = /^(كمّل|التالي|تخطّى|خلصت القصة|خلصت القطعة|فهمت|تخطّى القاعدة دلوقتي)$|عرفتها|خلصت|^تمام|^يلا/;
const button = (page, name) => page.getByRole("button", { name }).filter({ visible: true }).and(page.locator(":enabled")).first();
/** every screen of the lesson: as it opens, and again with the answer and its «ليه؟» shown */
const lessonSteps = async (page, audit) => {
  const adult = button(page, /فوق 18/);                          // the +18 question of explicit tracks
  const started = page.locator("[data-src='features/lesson/Segments.tsx']");
  await adult.or(started).first().waitFor();
  if (await adult.count()) { await audit("adult question"); await adult.click(); await started.waitFor(); }
  for (let i = 1; i <= 120; i++) {
    await audit(`screen${i}`);
    if (await page.locator("[data-src='features/lesson/LessonEnd.tsx']").count()) return;
    if (await button(page, GIVE_UP).count()) { await button(page, GIVE_UP).click(); await page.waitForTimeout(80); await audit(`screen${i} answered`); }
    await button(page, NEXT).click({ timeout: 4000 });
    await page.waitForTimeout(80);
  }
  throw new Error("the lesson never ended");
};
/** sums said in Arabic, on purpose from right to left ("50 ألف مقابل 10% = 500 ألف"): the checker reads them as reversed English */
const ARABIC_SUM = /^(?:÷ [\d%]+(?: = \d+)?|10% = 500|profit margin: 60 ÷ 400 = 15)$/;
const meant = i => i.type === "english-reversed" && ARABIC_SUM.test(i.text.trim());
const jobs = [];
if (only === "all" || only === "pages") for (const p of ["index.html", "topics.html", "grammar.html", "practice.html", "review.html", "profile.html", "start.html", "404.html", "read.html", "lab.html", "certificate.html"]) jobs.push({ t: p, expand: true });
if (site && (only === "all" || only === "pages")) jobs.push({ t: `read.html?id=${ARTICLE.id}`, steps: articleSteps });
if (site && (only === "all" || only === "pages")) for (const l of LABS) jobs.push({ t: `lab.html?id=${l.id}`, steps: labSteps });
if (only === "all" || only === "grammar") for (const g of GRAMMAR) jobs.push({ t: `grammar.html?u=${g.id}` });
if (only !== "grammar" && only !== "pages") for (const l of site ? uploads : []) jobs.push({ t: `lesson.html?id=${l.id}`, steps: lessonSteps });
if (only === "all" || only === "lessons") for (const l of LESSONS) jobs.push({ t: `lesson.html?id=${l.id}`, steps: lessonSteps });

const browser = await launch(args.browser || "chrome");
let errors = 0, warns = 0, checks = 0;
const bad = [];
try {
  // several pages at the same time (--jobs), each in a browser context of its own
  const queue = jobs.filter(j => !args.match || new RegExp(args.match).test(j.t)).flatMap(j => widths.map(w => ({ j, w })));
  const worker = async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const { j, w } = next;
      let res;
      try { res = await (args.check === "layout" ? layoutPage : auditPage)(browser, base + j.t, { width: w, steps: j.steps, expand: !!j.expand, shots: args.shots || null }); }
      catch (e) { res = [{ target: base + j.t, label: "crash", width: w, issues: [{ type: "audit-crash", severity: "error", text: String(e.message).split("\n")[0], where: "page", dir: "" }] }]; }
      for (const r of res) {
        checks++;
        r.issues = r.issues.filter(i => !meant(i));
        const e = r.issues.filter(i => i.severity === "error"), wr = r.issues.length - e.length;
        errors += e.length; warns += wr;
        if (r.issues.length) bad.push(r);
      }
    }
  };
  await Promise.all(Array.from({ length: Number(args.jobs || 4) }, worker));
} finally { await browser.close(); site?.close(); }
for (const r of bad) {
  console.log(`✗ ${r.target.replace(base, "")} [${r.label}] @${r.width}px${r.shot ? "  → " + r.shot : ""}`);
  for (const i of r.issues) console.log(`    ${i.severity === "error" ? "ERROR" : "warn "} ${i.type} in ${i.where}: ${args.check === "layout" ? i.text : JSON.stringify(i.text.slice(0, 80))}${i.detail ? " — " + i.detail : ""}`);
}
console.log(`\n${checks} checks (${jobs.length} pages × ${widths.length} widths, lessons stepped): ${errors} errors, ${warns} warnings`);
process.exit(errors || (args["fail-on"] === "warn" && warns) ? 1 : 0);
