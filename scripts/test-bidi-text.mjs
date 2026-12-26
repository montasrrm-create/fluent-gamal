// Server-side text hygiene (server/modules/authoring/text): every rule, idempotence, and "never damages correct text".
import { readdirSync, readFileSync } from "node:fs";
import { BIDI_VER, normalizeBidi as normalizeText, normalizeContent } from "./lib/server.mjs";
import { englishEndings } from "../server/modules/authoring/text/normalize.ts";
let pass = 0, fail = 0;
const eq = (name, got, want) => { if (got === want) pass++; else { fail++; console.log(`FAIL ${name}\n  got:  ${JSON.stringify(got)}\n  want: ${JSON.stringify(want)}`); } };
const n = s => normalizeText(s).text;

eq("W2 ? after Arabic", n("هل نحتاج Cache?"), "هل نحتاج Cache؟");
eq("W2 comma", n("أول كلمة, وتاني كلمة"), "أول كلمة، وتاني كلمة");
eq("W2 semicolon with space before", n("ده شرح ; وده تاني"), "ده شرح؛ وده تاني");
eq("English question is kept", n("He asked: So what?"), "He asked: So what?");
eq("quoted English question inside Arabic is kept", n("قول «How about you?» بعد كده"), "قول «How about you?» بعد كده");
eq("Arabic-Indic digits", n("عندي ٣ كتب و٢٠٢٦"), "عندي 3 كتب و2026");
eq("Persian digits", n("رقم ۱۲۳"), "رقم 123");
eq("invisible marks removed", n("\u200Fهذا \u202BEnglish\u202C نص\u200E"), "هذا English نص");
eq("bdi removed", n("عن <bdi>Cache</bdi> هنا"), "عن Cache هنا");
eq("dir/style removed, class kept", n('<span dir="ltr" class="en" style="color:red">Cache</span> سريع'), '<span class="en">Cache</span> سريع');
eq("nbsp", n("كلمة\u00A0تانية"), "كلمة تانية");
eq("space before Arabic comma", n("كلمة ، تانية"), "كلمة، تانية");
eq("comma gets a space after", n("كلمة،تانية"), "كلمة، تانية");
eq("multi spaces", n("كلمة    تانية"), "كلمة تانية");
eq("trim", n("  نص  "), "نص");
eq("entity lrm", n("نص&lrm; هنا"), "نص هنا");
eq("tags untouched", n('<b>مهم</b>: <i>too</i> + صفة'), '<b>مهم</b>: <i>too</i> + صفة');
eq("pure English untouched", n("You're too slow, aren't you? Yes; I am."), "You're too slow, aren't you? Yes; I am.");
eq("English-only digits", n("Room 12, floor 3."), "Room 12, floor 3.");
eq("correct text is not changed", n("الفرق بين such و so في الجملة، وبعدين too + صفة."), "الفرق بين such و so في الجملة، وبعدين too + صفة.");
eq("english dash and Arabic kept", n("good enough = كفاية (good enough)"), "good enough = كفاية (good enough)");
eq("a comma after a number or an English word, before Arabic", n("الساعة 10:30, وبعدين الـ docs, وبعدها run, build"), "الساعة 10:30، وبعدين الـ docs، وبعدها run, build");

eq("Markdown bold and code marks", n("ده **مهم** جدا. `npm run` كده"), "ده مهم جدا. npm run كده");
eq("Markdown list", n("النقط:\n- افتح الـ app\n* اقفله"), "النقط:\n• افتح الـ app\n• اقفله");
eq("a line end written as two characters", n("سطر.\\nسطر تاني"), "سطر.\nسطر تاني");
eq("power sign and English code are kept", n("النتيجة 2 ** 3") + n("use `x` and **y**"), "النتيجة 2 ** 3use `x` and **y**");

for (const s of ["## عنوان **مهم**", "هل نحتاج Cache?", "ده ٣, ٤ ; x", "\u200F<bdi>x</bdi> نص ,"]) eq("idempotent: " + s, n(n(s)), n(s));

const c = normalizeContent({ id: "x-p01", ar: "درس ?", words: [{ en: "slow", ar: "بطيء,", ex: "It's slow." }], list: ["رقم ٥", 7, null], note: { t: "هل ده Cache?" } });
eq("object: strings fixed at any depth", JSON.stringify(c.data), JSON.stringify({ id: "x-p01", ar: "درس؟", words: [{ en: "slow", ar: "بطيء،", ex: "It's slow." }], list: ["رقم 5", 7, null], note: { t: "هل ده Cache؟" } }));
eq("object: fixes counted", c.fixes.length, 4);
eq("object: summary by rule", JSON.stringify(c.summary.by_rule), JSON.stringify({ W2: 2, W8: 1, W2b: 1 }));
eq("object: clean input gives no summary", normalizeContent({ a: "نص سليم." }).summary, null);
// W6: the «.»/«:» after a short English ending of an Arabic line goes (it would land glued to the far left)
eq("W6 colon after a term", n("<p><b>يبقى have / has + V3:</b></p>"), "<p><b>يبقى have / has + V3</b></p>");
eq("W6 dot after a short example", n("<li>حاجة معروفة: the window.</li>"), "<li>حاجة معروفة: the window</li>");
eq("W6 plain text", n("سطر بيخلص بـ Deal."), "سطر بيخلص بـ Deal");
eq("W6 a whole English sentence keeps its dot", n("<p>زي: I found a bug in the login page.</p>"), "<p>زي: I found a bug in the login page.</p>");
eq("W6 abbreviation kept", n("<p>وغيرهم etc.</p>"), "<p>وغيرهم etc.</p>");
eq("W6 Arabic line kept", n("<p>جملة عربي خالص.</p>"), "<p>جملة عربي خالص.</p>");
{ // the built-in content holds none (content/: the one source of the lessons, units and labs shipped with the app)
  const found = [];
  const walk = (v, at) => typeof v === "string" ? englishEndings(v).forEach(([, line]) => found.push(`${at}: …${line.slice(-50)}`))
    : Array.isArray(v) ? v.forEach((x, i) => walk(x, `${at}[${i}]`)) : v && typeof v === "object" ? Object.entries(v).forEach(([k, x]) => k !== "code" && walk(x, `${at}.${k}`)) : null;
  for (const dir of ["lessons", "grammar", "labs"]) for (const f of readdirSync(new URL(`../content/${dir}`, import.meta.url)).filter(x => x.endsWith(".json"))) walk(JSON.parse(readFileSync(new URL(`../content/${dir}/${f}`, import.meta.url), "utf8")), f);
  eq("W6 built-in content: no Arabic line ends with English + mark", found.slice(0, 5).join("\n"), "");
}
eq("version is a positive integer", Number.isInteger(BIDI_VER) && BIDI_VER > 0, true);
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
