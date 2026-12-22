// Validate (and optionally upload) uploaded-content JSON files kept in the repo's sibling folders (e.g. ../content-sl).
// One file = one lesson ({...lesson}) or one grammar unit (id starting "g-p-").
//   node scripts/content-files.mjs check ../content-sl            validate every *.json, print errors
//   node scripts/content-files.mjs upload ../content-sl dev|prod  upsert each through the MCP endpoint, published, tier pro
// The admin key is read from ../../.secrets/mcp-admin-key.txt (first long token in it) and never printed.
import { readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { validateLesson, validateGrammar, sizeError } from "../server/modules/authoring/index.ts";

const [cmd, dir, target] = process.argv.slice(2);
if (!cmd || !dir) { console.log("usage: content-files.mjs check|upload <folder> [dev|prod]"); process.exit(2); }
const files = readdirSync(dir).filter(f => f.endsWith(".json")).sort();
const items = files.map(f => ({ f, o: JSON.parse(readFileSync(join(dir, f), "utf8")) }));
let bad = 0;
for (const { f, o } of items) {
  const grammar = String(o.id || "").startsWith("g-p-");
  const errs = [...(grammar ? validateGrammar(o) : validateLesson(o)).errors, ...[sizeError(o)].filter(Boolean)];
  if (errs.length) { bad++; console.log(`✗ ${f}\n  - ${errs.join("\n  - ")}`); } else console.log(`✓ ${f}  (${o.id})`);
}
if (bad) { console.log(`\n${bad} file(s) with errors`); process.exit(1); }
if (cmd !== "upload") process.exit(0);

const host = target === "prod" ? "https://fluent-gamal.pages.dev" : "https://dev.fluent-gamal.pages.dev";
const keyFile = resolve(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"), "../../.secrets/mcp-admin-key.txt");
const key = (readFileSync(keyFile, "utf8").match(/[A-Za-z0-9_-]{32,}/) || [])[0];
if (!key) { console.log("no admin key found"); process.exit(1); }
let id = 0;
async function call(name, args) {
  const r = await fetch(host + "/mcp", { method: "POST", headers: { "content-type": "application/json", accept: "application/json, text/event-stream",
    authorization: "Bearer " + key, "user-agent": "fluent-content-script" },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method: "tools/call", params: { name, arguments: args } }) });
  const j = await r.json();
  if (j.error) throw new Error(j.error.message);
  const t = j.result.content.map(c => c.text).join("\n");
  if (j.result.isError) throw new Error(t);
  return t;
}
for (const { f, o } of items) {
  const grammar = o.id.startsWith("g-p-");
  try {
    await call(grammar ? "upsert_grammar_unit" : "upsert_lesson", { [grammar ? "unit" : "lesson"]: o, publish: true, tier: "pro", sort: items.findIndex(x => x.o === o) + 1 });
    console.log(`↑ ${o.id} → ${host}`);
  } catch (e) { bad++; console.log(`✗ ${o.id}: ${String(e.message).slice(0, 400)}`); }
}
process.exit(bad ? 1 : 0);
