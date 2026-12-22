// Scans every string of the built-in data (data/*.js) and of uploaded-content JSON folders for the
// mixed Arabic/English writing rules in server/modules/authoring/text/lint.ts.
//   node scripts/bidi-scan.mjs [../content-sl ../content-st ../content-mk]
import { readFileSync, readdirSync } from "node:fs";
import { loadBuiltins } from "./gen-builtin-ids.mjs";
import { bidiLint } from "../server/modules/authoring/index.ts";

const out = [];
const walk = (v, path, id) => {
  if (typeof v === "string") { for (const p of bidiLint(v)) out.push({ id, path, ...p }); return; }
  if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) walk(x, path ? path + "." + k : k, id);
};
const { LESSONS, GRAMMAR, TRACKS } = loadBuiltins();
for (const x of [...LESSONS, ...GRAMMAR, ...TRACKS]) walk(x, "", x.id);
for (const dir of process.argv.slice(2))
  for (const f of readdirSync(dir).filter(f => f.endsWith(".json"))) { const o = JSON.parse(readFileSync(dir + "/" + f, "utf8")); walk(o, "", o.id); }
const by = {}; out.forEach(o => (by[o.rule] = (by[o.rule] || 0) + 1));
for (const o of out) console.log(`${o.rule}  ${o.id} ${o.path}: …${o.at}…`);
console.log(`\n${out.length} problem(s)`, by);
process.exitCode = out.length ? 1 : 0;
