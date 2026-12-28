// A reading article uploaded over MCP, against an in-memory D1 that has no `articles` table yet (as the live one).
//   node scripts/test-article.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { api, exampleArticle, exampleLesson, mcp, validateArticle } from "./lib/server.mjs";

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
const article = () => structuredClone(exampleArticle), without = (...words) => ({ ...article(), glossary: article().glossary.filter(g => !words.includes(g.en)) });
const errorsOf = a => validateArticle(a).errors, has = (list, re) => list.some(e => re.test(e));
const site = async path => { const r = await api({ request: new Request("https://dev.example.test/api/" + path), env, params: { path: path.split("?")[0].split("/") } }); return { status: r.status, body: await r.json() }; };

console.log("guide");
let t = await tool("get_authoring_guide", {});
ok(/## C\) Reading article/.test(t.text) && t.text.includes(exampleArticle.title) && /on ANY of its words/.test(t.text), "the guide explains the article, with an example");

console.log("validation");
ok(validateArticle(article()).ok, "the guide's example passes", errorsOf(article()));
let e = errorsOf(without("duck", "wet", "turn off", "sorry"));
ok(e.length === 1 && ['"duck"', '"wet"', '"turns"', '"off"', '"Sorry"'].every(w => e[0].toLowerCase().includes(w.toLowerCase())), "every missing word is listed at once", e);
e = errorsOf({ ...without("turn off"), glossary: [...without("turn off").glossary, { en: "turns", ar: "بيلف" }, { en: "off", ar: "بعيد" }] });
ok(has(e, /turns? .*off/i), "a phrasal verb cut into two words is refused", e);
e = errorsOf({ ...article(), sentences: [{ en: "It was raining cats and birds.", ar: "كانت بتمطر" }] });
ok(has(e, /sentences\[0\]/) && has(e, /"cats"/), "a sentence that is not in the text, and its words left without a meaning", e);
e = errorsOf({ ...article(), id: "cm-p01", intro: "English only here", lvl: "Z9", why: "x" });
ok(has(e, /^id:/) && has(e, /^intro:/) && has(e, /lvl/) && has(e, /unknown field "why"/), "id, intro, level and unknown fields", e);

console.log("upload");
t = await tool("upsert_article", { article: without("duck") });
ok(t.res.isError && has(t.data.errors, /"duck"/) && t.data.correct_shape, "refused with the word and the shape", t.data);
t = await tool("upsert_article", { article: article() });
ok(t.data.ok === true && t.data.status === "published" && /read\.html\?id=cm-a01/.test(JSON.stringify(t.data)), "saved, published, with its link", t.data);
t = await tool("upsert_lesson", { lesson: exampleLesson() });
ok(t.data.ok === true, "a lesson still saves", t.data);
t = await tool("list_content", { kind: "article" });
ok(t.text.includes("cm-a01") && !t.text.includes("hp-p01"), "listed by kind", t.data);
let r = await site("content/catalog");
ok(r.body.items.some(i => i.id === "cm-a01" && i.kind === "article") && r.body.items.some(i => i.kind === "lesson"), "the catalog has lessons and articles", r.body);
await tool("set_tier", { id: "cm-a01", tier: "free" });
r = await site("content/item/cm-a01");
ok(r.status === 200 && r.body.data.text === exampleArticle.text && r.body.data.glossary.length === exampleArticle.glossary.length, "a free article opens for everyone, unchanged", r);
await tool("set_tier", { id: "cm-a01", tier: "pro" });
r = await site("content/item/cm-a01");
ok(r.status !== 200 && !JSON.stringify(r.body).includes("Eight floors"), "a pro one does not", r);

console.log("a new track, moving, deleting");
t = await tool("upsert_article", { article: { ...article(), id: "ck-a01", new_track: { id: "ck", name: "المطبخ", desc: "أكل ووصفات" } }, again: true });
ok(t.data.ok === true, "an article opens its own new track", t.data);
r = await site("content/catalog");
ok(r.body.tracks.some(x => x.id === "ck"), "a track with only an article is shown", r.body.tracks);
t = await tool("move_content", { id: "ck-a01", to_track: "hp", acknowledge_id_change: true });
ok(t.data.ok === true, "moved to another track", t.data);
t = await tool("list_content", { kind: "article" });
ok(t.text.includes('"cm-a01"') && t.text.includes('"hp-a01"') && !t.text.includes('"ck-a01"'), "under its new id, and the other article is untouched", t.data);
t = await tool("delete_content", { id: "cm-a01", confirm: true });
r = await site("content/item/cm-a01");
ok(r.status === 404, "deleted", [t.data, r]);
console.log(`\n${n - failed}/${n} passed`);
process.exit(failed ? 1 : 0);
