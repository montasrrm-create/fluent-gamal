// A lab uploaded over MCP, against an in-memory D1 that has no `labs` table yet (as the live one).
//   node scripts/test-lab.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { api, exampleLab, exampleLesson, mcp, validateLab } from "./lib/server.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
function fakeD1() {
  const db = new DatabaseSync(":memory:");
  for (const m of ["0001_init.sql", "0003_content.sql"]) db.exec(readFileSync(root + "migrations/" + m, "utf8"));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a.map(v => (v === undefined ? null : v))),
    first: async col => { const r = db.prepare(sql).get(...args); return r ? (col ? r[col] : { ...r }) : null; },
    all: async () => ({ results: db.prepare(sql).all(...args).map(r => ({ ...r })) }),
    run: async () => { const r = db.prepare(sql).run(...args); return { success: true, meta: { changes: Number(r.changes) } }; },
  });
  return { prepare: sql => stmt(sql), _db: db };
}
const env = { DB: fakeD1() };
const KEY = "test-admin-key-0123456789abcdefghijklmnop";
env.DB._db.prepare("INSERT INTO admin_keys (key_hash, label, created_at) VALUES (?, 'test', ?)")
  .run(createHash("sha256").update(KEY).digest("hex"), new Date().toISOString());

let n = 0, failed = 0, rid = 0;
function ok(cond, name, extra) {
  n++;
  if (cond) console.log("  ok   " + name);
  else { failed++; console.log("  FAIL " + name + (extra !== undefined ? "\n       " + JSON.stringify(extra).slice(0, 900) : "")); }
}
async function tool(name, args) {
  const body = JSON.stringify({ jsonrpc: "2.0", id: ++rid, method: "tools/call", params: { name, arguments: args } });
  const request = new Request("https://dev.example.test/mcp", { method: "POST", body,
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${KEY}` } });
  const res = (await (await mcp({ request, env, params: { path: [] } })).json()).result;
  const text = res.content[0].text;
  return { res, text, data: text.startsWith("#") ? null : JSON.parse(text) };
}

const lab = () => structuredClone(exampleLab), errorsOf = l => validateLab(l).errors, has = (list, re) => list.some(e => re.test(e));
/** the example with one thing changed */
const edited = change => { const l = lab(); change(l); return errorsOf(l); };
const site = async path => { const r = await api({ request: new Request("https://dev.example.test/api/" + path), env, params: { path: path.split("?")[0].split("/") } }); return { status: r.status, body: await r.json() }; };
const question = (l, type) => l.steps.flatMap(s => s.questions).find(q => q.type === type);

console.log("guide");
let t = await tool("get_authoring_guide", {});
ok(/## D\) Lab/.test(t.text) && t.text.includes(exampleLab.task.title) && ["choice", "fields", "match", "order", "write"].every(x => t.text.includes(`. ${x} {`)), "the guide explains every question type, with an example");

console.log("validation");
ok(validateLab(lab()).ok, "the guide's example passes", errorsOf(lab()));
for (const id of ["ai-lab01", "ai-lab02", "ai-lab03"]) {
  const l = JSON.parse(readFileSync(`${root}content/labs/${id}.json`, "utf8"));
  ok(validateLab(l).ok, `${id} passes`, errorsOf(l));
}
const REFUSED = [
  ["an option with no explanation", l => { delete question(l, "choice").options[1].why; }, /options\[1\]\.why/],
  ["no right option", l => { delete question(l, "choice").options[0].right; }, /mark the right one/],
  ["every option right", l => { question(l, "choice").options.forEach(o => { o.right = true; }); }, /every option is right/],
  ["the same option twice", l => { question(l, "choice").options[1].text = "$text"; }, /appears twice/],
  ["a field without its accepted answers", l => { question(l, "fields").fields[0].accept = []; }, /accept/],
  ["an answer both right and wrong", l => { question(l, "fields").fields[1].wrong[0].is.push("String"); }, /right and wrong/],
  ["no hint", l => { delete question(l, "match").hint; }, /hint/],
  ["nothing to match", l => { question(l, "match").pairs[1].right = question(l, "match").pairs[0].right; }, /nothing to match/],
  ["an order with a repeated line", l => { question(l, "order").items[1] = question(l, "order").items[0]; }, /appears twice/],
  ["a model answer that fails its rubric", l => { question(l, "write").criteria[0].need = [["set_transient"]]; }, /model answer fails/],
  ["a model answer that is too short", l => { question(l, "write").words = 150; }, /fewer than/],
  ["a rubric the task text passes", l => { question(l, "write").criteria.forEach(c => { c.need = [["cards", "summaries", "page"]]; }); question(l, "write").model += " The page is fine."; }, /copying the task/],
  ["the same question twice", l => { l.steps[1].questions.push(structuredClone(l.steps[0].questions[0])); }, /same question/],
  ["a link that is not https", l => { l.sources[0].url = "developer.wordpress.org"; }, /https/],
  ["a missing check date", l => { l.checked = "yesterday"; }, /checked/],
  ["an unknown skill, type and field", l => { l.steps[0].skill = "magic"; l.steps[1].questions[0].type = "essay"; l.extra = 1; }, /skill/],
  ["a lesson's id", l => { l.id = "ai-p90"; }, /^id:/],
  ["a copied page", l => { l.steps[0].quote = "word ".repeat(200).trim(); }, /quote/],
];
for (const [name, change, re] of REFUSED) { const e = edited(change); ok(has(e, re), `refused: ${name}`, e); }

console.log("upload");
const bad = lab(); delete question(bad, "choice").options[1].why;
t = await tool("upsert_lab", { lab: bad });
ok(t.res.isError && has(t.data.errors, /why/) && t.data.correct_shape, "refused with the place and the shape", t.data);
t = await tool("upsert_lab", { lab: lab(), tier: "free", sort: 20 });
ok(t.data.ok === true && t.data.status === "published" && /lab\.html\?id=ai-lab90/.test(JSON.stringify(t.data)), "saved, published, with its link", t.data);
t = await tool("upsert_lesson", { lesson: exampleLesson() });
ok(t.data.ok === true, "a lesson still saves", t.data);
let r = await site("content/item/ai-lab90");
ok(r.status === 200 && JSON.stringify(r.body.data) === JSON.stringify(exampleLab), "opens for everyone exactly as written, the code's spaces too", r);
t = await tool("get_content", { id: "ai-lab90" });
ok(t.text.includes("wp_trim_words") && t.text.includes("accept"), "read back in full, with its accepted answers", t.data);

console.log("order, edit, list, move, delete");
const second = { ...lab(), id: "ai-lab91" };
await tool("upsert_lab", { lab: second, tier: "free", sort: 10, again: true });
t = await tool("list_content", { kind: "lab", track: "ai" });
ok(t.text.indexOf('"ai-lab91"') > 0 && t.text.indexOf('"ai-lab91"') < t.text.indexOf('"ai-lab90"') && !t.text.includes("hp-p01"), "the labs of a track, in their order", t.data);
const renamed = lab(); renamed.ar = "ملخصات أقصر"; question(renamed, "fields").fields[0].accept.push("55 words");
t = await tool("upsert_lab", { lab: renamed });
r = await site("content/item/ai-lab90");
ok(t.data.ok === true && r.body.data.ar === "ملخصات أقصر" && question(r.body.data, "fields").fields[0].accept.includes("55 words"), "edited in place, still free", [t.data, r.status]);
r = await site("content/catalog");
ok(r.body.items.some(i => i.id === "ai-lab90" && i.kind === "lab") && r.body.items.some(i => i.kind === "lesson"), "the catalog has lessons and labs", r.body);
await tool("set_status", { id: "ai-lab91", status: "draft" });
r = await site("content/item/ai-lab91");
ok(r.status !== 200, "a draft is not shown", r);
await tool("set_tier", { id: "ai-lab90", tier: "pro" });
r = await site("content/item/ai-lab90");
ok(r.status !== 200 && !JSON.stringify(r.body).includes("wp_trim_words"), "a pro one does not open for a visitor", r);
t = await tool("upsert_lab", { lab: { ...lab(), id: "wd-lab01", new_track: { id: "wd", name: "تصميم المواقع", desc: "شغل حقيقي" } }, again: true });
ok(t.data.ok === true, "a lab opens its own new track", t.data);
t = await tool("move_content", { id: "wd-lab01", to_track: "ai", acknowledge_id_change: true });
ok(t.data.ok === true && JSON.stringify(t.data).includes("ai-lab01"), "moved to another track", t.data);
t = await tool("delete_content", { id: "ai-lab90", confirm: true });
r = await site("content/item/ai-lab90");
ok(r.status === 404, "deleted", [t.data, r]);
t = await tool("list_content", { kind: "lab" });
ok(t.text.includes('"ai-lab01"') && t.text.includes('"ai-lab91"') && !t.text.includes('"ai-lab90"') && !t.text.includes('"wd-lab01"'), "the others are untouched", t.data);
console.log(`\n${n - failed}/${n} passed`);
process.exit(failed ? 1 : 0);
