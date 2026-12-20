// Tests for mixed Arabic/English: the browser isolator (js/common.js bidiHTML/rich) and the writing lint.
// Run: node scripts/test-bidi.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { bidiLint, bidiFix } from "../functions/_lib/bidi-lint.js";
import { validateGrammar } from "../functions/_lib/content.js";
import { EXAMPLE_GRAMMAR } from "../functions/_lib/builtin-ids.js";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = fs.readFileSync(root + "js/common.js", "utf8").replace(/\r\n/g, "\n");
const pick = re => { const m = src.match(re); assert.ok(m, String(re)); return m[0]; };
const ctx = vm.createContext({});
vm.runInContext([
  pick(/const BIDI_INLINE[\s\S]*?\nfunction bdiRun[\s\S]*?\n}\n/),
  pick(/function bidiLines[\s\S]*?\n}\n/),
  "this.bidiHTML = bidiHTML; this.bidiLines = bidiLines;"].join("\n"), ctx);
const B = ctx.bidiHTML, LINES = ctx.bidiLines;
let passed = 0;
const test = (name, fn) => { try { fn(); passed++; console.log("ok  ", name); } catch (e) { console.error("FAIL", name, "\n", e.message); process.exitCode = 1; } };
const bdis = h => (h.match(/<bdi>/g) || []).length;

test("formatting inside an English run keeps ONE isolate (i, span.en, b, code)", () => {
  assert.equal(B("find <i>out</i> = يكتشف"), "<bdi>find <i>out</i></bdi> = يكتشف");
  assert.equal(bdis(B(`المصطلح <span class="en">product</span>-market fit مهم`)), 1);
  assert.equal(bdis(B("الـ <b>Software</b> Architecture بتاعتك")), 1);
  assert.equal(bdis(B("اكتب <code>npm</code> install في الترمينال")), 1);
});
test("entities stay inside the run: P&amp;L is one isolate", () => {
  assert.equal(B("اقرا الـ P&amp;L كويس"), "اقرا الـ <bdi>P&amp;L</bdi> كويس");
});
test("numbers + English unit, lists with slashes", () => {
  assert.equal(B("فيه 5 GB بس"), "فيه <bdi>5 GB</bdi> بس");
  assert.equal(bdis(B("القيم: Fresh / Honest / Slow")), 1);
});
test("numbers alone and Arabic alone are untouched", () => {
  for (const s of ["سنة 1997 كانت صعبة", "45% من العملاء", "مفيش إنجليزي هنا", "من <bdi>6</bdi> دروس"]) assert.equal(B(s), s);
});
test("sentence punctuation: English sentence keeps its own, a word leaves it to Arabic", () => {
  assert.equal(B("قال: So what?"), "قال: <bdi>So what?</bdi>");
  assert.equal(B("ابدأ بـ Neville never gave up. وبعدين"), "ابدأ بـ <bdi>Neville never gave up.</bdi> وبعدين");
  assert.equal(B("هل نحتاج Cache؟"), "هل نحتاج <bdi>Cache</bdi>؟");
});
test("idempotent: a second pass changes nothing", () => {
  for (const s of ["find <i>out</i> = يكتشف · give <i>up</i> = يستسلم", "اقرا الـ P&amp;L", "قال: Neville never gave up.", "<b>give</b> = يدي، بس <b>give up</b> = يستسلم"]) {
    const once = B(s); assert.equal(B(once), once);
  }
});
test("block tags split runs; bold around Arabic is kept", () => {
  assert.equal(B("<p>one</p><p>two</p>"), "<p><bdi>one</bdi></p><p><bdi>two</bdi></p>");
  assert.equal(B("<b>give up = يستسلم</b>"), "<b><bdi>give up</bdi> = يستسلم</b>");
});
test("runs that cross tags stay ONE isolate and the HTML stays well nested", () => {
  assert.equal(B(`مثال: <span class="en"><b>Before running</b> the app, <b>install</b> it.</span>`), `مثال: <span class="en"><bdi><b>Before running</b> the app, <b>install</b> it.</bdi></span>`);
  assert.equal(B("Hello world."), "<bdi>Hello world.</bdi>");   // English only, in an RTL box
  assert.equal(B("المستقبل في الـ passive: <b>will be</b> + V3."), "المستقبل في الـ <bdi>passive: <b>will be</b> + V3.</bdi>");
  const h = B(`كلمة قصيرة ← <span class="en">-er than / the -est</span>: <span class="en">fast</span> → <span class="en">faster</span>`);
  assert.equal(bdis(h), 1);
  assert.equal(h, `كلمة قصيرة ← <bdi><span class="en">-er than / the -est</span>: <span class="en">fast</span> → <span class="en">faster</span></bdi>`);
});
test("brackets and quotes opened in Arabic stay outside the isolate", () => {
  assert.equal(B("الخلفية (past continuous): الناس"), "الخلفية (<bdi>past continuous</bdi>): الناس");
  assert.equal(B("قال «So what?» وسكت"), "قال «<bdi>So what?</bdi>» وسكت");
  assert.equal(B(`قال "So what?" وسكت`), `قال <bdi>"So what?"</bdi> وسكت`);
  assert.equal(B("القاعدة: is → was (في الماضي)"), "القاعدة: <bdi>is → was</bdi> (في الماضي)");
});
test("left-to-right boxes (.formula, .en, options): Arabic runs are isolated instead", () => {
  const L = h => B(h, "ltr");
  assert.equal(L("find <i>out</i> = يكتشف · give <i>up</i> = يستسلم"), "find <i>out</i> = <bdi>يكتشف</bdi> · give <i>up</i> = <bdi>يستسلم</bdi>");
  assert.equal(L("look up to = يقتدي بـ · put off = يأجل"), "look up to = <bdi>يقتدي بـ</bdi> · put off = <bdi>يأجل</bdi>");
  assert.equal(L("night / light — كلهم بيتنطقوا «-ايت»"), "night / light — <bdi>كلهم بيتنطقوا «-ايت»</bdi>");
  assert.equal(L("be + V3 (للماضي)"), "be + V3 (<bdi>للماضي</bdi>)");
  assert.equal(L("مستني بحماس"), "<bdi>مستني بحماس</bdi>");
  assert.equal(L("Plain English."), "Plain English.");
  const once = L(B("find out = يكتشف · give up = يستسلم")); assert.equal(L(once), once);
});
test("escaped user text (arT): quotes and ampersands", () => {
  assert.equal(B("درس &quot;Pitch&quot; في R&amp;D"), `درس <bdi>"Pitch"</bdi> في <bdi>R&amp;D</bdi>`);
});
test("two touching isolates are merged into one", () => {
  assert.equal(bdis(B("<code>a</code> <code>b</code> هنا").replace(/<code>.*?<\/code>/g, "")), 1);
});
test("every built-in + content-folder string: no touching isolates, nesting kept, text kept, idempotent", () => {
  const box = vm.createContext({});
  const files = ["tracks.js", ...fs.readdirSync(root + "data").filter(f => f.endsWith(".js") && f !== "tracks.js" && f !== "placement.js")];
  vm.runInContext(files.map(f => fs.readFileSync(root + "data/" + f, "utf8")).join("\n;\n") + ";globalThis.__o={LESSONS,GRAMMAR};", box);
  const bad = [];
  const txt = h => h.replace(/<[^>]*>/g, "").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  const nested = h => { const st = []; for (const m of h.matchAll(/<(\/?)([a-z]+)\b[^>]*>/gi)) { const n = m[2].toLowerCase(); if (/^(br|img|hr|wbr)$/.test(n)) continue; if (!m[1]) st.push(n); else if (st.pop() !== n) return false; } return !st.length; };
  const scan = (v, where) => { if (typeof v === "string") { if (/[A-Za-z]/.test(v)) { const h = B(v), p = [];
      if (/[\u0600-\u06FF]/.test(v) && /<\/bdi>(?:[ \t]|<\/?(?:b|i|em|strong|span)\b[^>]*>)*<bdi>/.test(h)) p.push("touching isolates");
      if (nested(v) && !nested(h)) p.push("broken nesting");
      if (txt(h) !== txt(v)) p.push("text changed");
      if (B(h) !== h) p.push("not idempotent");
      const l = B(h, "ltr"); if (!nested(l) && nested(v)) p.push("ltr: broken nesting"); if (txt(l) !== txt(v)) p.push("ltr: text changed"); if (B(l, "ltr") !== l) p.push("ltr: not idempotent");
      if (p.length) bad.push(where + " [" + p + "]: " + h.slice(0, 160)); } }
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) scan(x, where + "." + k); };
  for (const x of [...box.__o.LESSONS, ...box.__o.GRAMMAR]) scan(x, x.id);
  for (const d of ["content-sl", "content-st", "content-mk"].map(d => root + "../" + d).filter(d => fs.existsSync(d)))
    for (const f of fs.readdirSync(d).filter(f => f.endsWith(".json"))) { const o = JSON.parse(fs.readFileSync(d + "/" + f, "utf8")); scan(o, o.id); }
  assert.deepEqual(bad, []);
});
test("lint: rules and safe fixes", () => {
  assert.deepEqual(bidiLint("هل نحتاج Cache?").map(p => p.rule), ["W2b"]);
  assert.deepEqual(bidiLint("اسأل بعدها So what?"), []);
  assert.deepEqual(bidiLint("عن Architecture الـSystem").map(p => p.rule), ["W1"]);
  assert.equal(bidiFix("أعتقد, believe"), "أعتقد، believe");
  assert.equal(bidiFix("قول ٤ جمل"), "قول 4 جمل");
  assert.deepEqual(bidiLint("Plain English, ok?"), []);
});
test("uploads are refused when the Arabic/English writing rules are broken", () => {
  const ok = validateGrammar(JSON.parse(JSON.stringify(EXAMPLE_GRAMMAR)));
  assert.equal(ok.errors.filter(e => /Arabic|English|digits/.test(e) && /near/.test(e)).length, 0, ok.errors.join("\n"));
  const bad = JSON.parse(JSON.stringify(EXAMPLE_GRAMMAR)); bad.hook = "هل نحتاج Cache? فكّر فيها";
  assert.ok(validateGrammar(bad).errors.some(e => /^hook: .*؟/.test(e)), validateGrammar(bad).errors.join("\n"));
});

test("trailing . : , ; ! ? stay WITH the English word (no \".punch\" / \":Pitch\" in an RTL line)", () => {
  assert.equal(B("بتدي punch."), "بتدي <bdi>punch.</bdi>");
  assert.equal(B("Pitch: كلام"), "<bdi>Pitch:</bdi> كلام");
  assert.equal(B("However, ده مهم"), "<bdi>However,</bdi> ده مهم");
  assert.equal(B("الحد الأقصى 50."), "الحد الأقصى <bdi>50.</bdi>");
  assert.equal(B("أول should've، تاني must've"), "أول <bdi>should\u2019ve</bdi>، تاني <bdi>must\u2019ve</bdi>".replace(/\u2019/g, "'"));
});
test("a formula box: every line takes the direction of what it says", () => {
  const f = LINES('<div class="formula">should have + V3 = كان المفروض (ماحصلش)<br>ever / never → have + V3<br>ناس → who</div>');
  assert.match(f, /<span class="fl" dir="rtl">should have \+ V3 = كان المفروض \(ماحصلش\)<\/span>/);
  assert.match(f, /<span class="fl" dir="ltr">ever \/ never → have \+ V3<\/span>/);
  assert.match(f, /<span class="fl" dir="rtl">ناس ← who<\/span>/);          // the arrow points the way the line reads
  assert.equal(LINES(f), f);                                                // idempotent
  assert.equal(LINES("<p>مش formula</p>"), "<p>مش formula</p>");
});
test("Arabic next to an English isolate that already exists is isolated alone (never wrapped together with it)", () => {
  assert.equal(B("<bdi><b>flow / though</b></bdi> — كلهم «-أو»", "ltr"), "<bdi><b>flow / though</b></bdi> — <bdi>كلهم «-أو»</bdi>");
});
test("numeric expressions are one isolate: 150,000 ÷ 0.25 = 600, 4–6, 2026-11-03, 10% = 500, 10:30", () => {
  assert.equal(B("الناتج 150,000 ÷ 0.25 = 600 كويس"), "الناتج <bdi>150,000 ÷ 0.25 = 600</bdi> كويس");
  assert.equal(B("المدى 4–6 دقايق"), "المدى <bdi>4–6</bdi> دقايق");
  assert.equal(B("التاريخ 2026-11-03 مهم"), "التاريخ <bdi>2026-11-03</bdi> مهم");
  assert.equal(B("مقابل 10% = 500 ألف"), "مقابل <bdi>10% = 500</bdi> ألف");
  assert.equal(B("عندي 3 كتب و5 أقلام"), "عندي 3 كتب و5 أقلام");   // plain numbers are left alone
});
test("an English template with Arabic placeholders in [ ] is ONE isolate", () => {
  assert.equal(B("الوصفة: You're as [صفة] as [حاجة] ده"), "الوصفة: <bdi>You're as [صفة] as [حاجة]</bdi> ده");
});
test("an ellipsis followed by a full stop stays together, and two English sentences in a row merge into one isolate", () => {
  assert.equal(B("قول: I have… since… / for…. I have made mistakes, but…"), "قول: <bdi>I have… since… / for…. I have made mistakes, but…</bdi>");
});
console.log(`\n${passed} passed${process.exitCode ? ", SOME FAILED" : ""}`);
