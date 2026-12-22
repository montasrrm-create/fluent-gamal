// Every built-in question must explain its answer, every rule must be laid out.
// Run: node scripts/test-why.mjs
import { loadBuiltins } from "./lib/builtins.mjs";
import { bidiLint, validateGrammar } from "./lib/server.mjs";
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
console.log(`${n - bad}/${n} passed`); process.exit(bad ? 1 : 0);
