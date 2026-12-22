// Every built-in question must explain its answer, every rule must be laid out, and the text layout engine must be stable.
// Run: node scripts/test-why.mjs
import fs from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { loadBuiltins } from "./gen-builtin-ids.mjs";
import { validateGrammar } from "../functions/_lib/content.js";
import { bidiLint } from "../functions/_lib/bidi-lint.js";
let bad = 0, n = 0;
const ok = (c, m, x) => { n++; if (!c) { bad++; console.error("FAIL", m, x ?? ""); } };
const { LESSONS, GRAMMAR } = loadBuiltins();
const good = w => typeof w === "string" && w.trim().length >= 20;
for (const g of GRAMMAR) {
  g.items.forEach((it, i) => ok(good(it[3]), `${g.id} item ${i} has no why`));
  ok(/<p>/.test(g.rule) && /<li>/.test(g.rule), `${g.id} rule is not laid out`);
  const e = validateGrammar({ ...g, id: g.id.replace("g-", "g-p-"), level: undefined, lvl: g.lvl }).errors.filter(x => /^(rule|items)/.test(x));
  ok(!e.length, `${g.id} rejected by the validator`, e);
}
for (const L of LESSONS) {
  L.gaps.forEach((x, i) => ok(good(x[2]), `${L.id} gap ${i} has no why`));
  L.quiz.forEach((x, i) => ok(good(x[3]), `${L.id} quiz ${i} has no why`));
  for (const k of ["order", "translate"]) (L[k] || []).forEach((x, i) => ok(good(x.why), `${L.id} ${k} ${i} has no why`));
  const lint = [...L.gaps.map(x => x[2]), ...L.order.map(x => x.why), ...L.translate.map(x => x.why)].flatMap(t => bidiLint(t || "").map(p => p.rule + " " + p.at));
  ok(!lint.length, `${L.id} mixed-text lint`, lint);
}
// tidy(): one sentence per line, idempotent, leaves decimals / abbreviations / lists / markup alone
const src = fs.readFileSync(fileURLToPath(new URL("../js/common.js", import.meta.url)), "utf8").replace(/\r\n/g, "\n");
const ctx = vm.createContext({}); vm.runInContext(src.match(/function tidy[\s\S]*?\n}\n/)[0] + "this.tidy = tidy;", ctx);
const T = ctx.tidy, B = '<span class="ln"></span>';
const eq = (a, b, m) => ok(T(a) === b, m, T(a));
eq("الجملة الأولى. الجملة التانية؟ التالتة.", `الجملة الأولى.${B}الجملة التانية؟${B}التالتة.`, "splits sentences");
eq("<b>سامي</b> بيتعلم. <b>نور</b> مبرمجة.", `<b>سامي</b> بيتعلم.${B}<b>نور</b> مبرمجة.`, "splits before a bold word");
eq("قال كلمته. Give up معناها يستسلم.", `قال كلمته.${B}Give up معناها يستسلم.`, "splits before a sentence that opens in English");
eq("السعر 3.5 جنيه بس.", "السعر 3.5 جنيه بس.", "decimals");
eq("د. أحمد وصل.", "د. أحمد وصل.", "abbreviation");
eq("1. اكتب الجملة.", "1. اكتب الجملة.", "numbered item");
eq("استنى... وبعدين كمّل.", "استنى... وبعدين كمّل.", "ellipsis");
eq("He left. She stayed.", "He left. She stayed.", "English text");
eq("أوقات خلصت: We sold it last year.", `أوقات خلصت:${B}We sold it last year.`, "an English example gets its own line");
eq("المقارنة: good ← better", "المقارنة: good ← better", "a short form stays on the line");
eq("<p>أول.</p> <p>تاني.</p>", "<p>أول.</p> <p>تاني.</p>", "paragraphs");
for (const L of LESSONS) { const a = T(L.intro); ok(T(a) === a, `${L.id} intro: tidy is stable`); }
console.log(`${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
