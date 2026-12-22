// A lesson with a passage uploaded over MCP, read back as the app plays it, against an in-memory D1.
//   node scripts/test-passage.mjs
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { exampleLesson, mcp, validateLesson } from "./lib/server.mjs";
import { passageExample } from "../server/modules/authoring/steps/passageExample.ts";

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
const lesson = { ...exampleLesson(), passage: structuredClone(passageExample) };
const errorsOf = p => validateLesson({ ...lesson, passage: p }).errors;
const has = (list, re) => list.some(e => re.test(e));

console.log("guide");
let t = await tool("get_authoring_guide", {});
ok(t.text.includes("- passage (optional)") && t.text.includes("Fixing a Bug Before Lunch") && /Built-in words[^\n]*\bthe\b/.test(t.text), "the guide explains the passage, with an example and the built-in words");

console.log("validation");
ok(validateLesson(lesson).ok, "the guide's example passes", validateLesson(lesson).errors);
ok(validateLesson(exampleLesson()).ok, "a lesson without a passage is still valid");
const holes = structuredClone(passageExample);
holes.glossary = holes.glossary.filter(g => !["customer", "lunch", "figure out"].includes(g.en));
let e = errorsOf(holes);
ok(e.length === 1 && /3 words have no meaning/.test(e[0]) && ['"customer"', '"lunch"', '"figured"'].every(w => e[0].includes(w)), "all missing words are listed in one message", e);
e = errorsOf({ ...passageExample, glossary: [...passageExample.glossary, { en: "bug", ar: "بق" }, { en: "giraffe", ar: "زرافة" }] });
ok(has(e, /passage\.glossary\[\d+\]\.en: duplicate glossary entry "bug"/) && has(e, /"giraffe" is never found/), "duplicate and unused entries are named", e);
e = errorsOf({ title: "T", text: "short", glossary: [{ en: "short", ar: "x", extra: 1 }] });
ok(has(e, /too short/) && has(e, /must be Arabic/) && has(e, /unknown field "extra"/), "short text, non-Arabic meaning, unknown field", e);
e = errorsOf({ ...passageExample, glossary: passageExample.glossary.map(g => (g.split || g.note ? g : [g.en, g.ar])) });
ok(e.length === 0, "[en, ar] pair rows are read", e);
ok(has(errorsOf("text"), /passage: must be an object/), "a string instead of the object");

console.log("upload");
t = await tool("upsert_lesson", { lesson: { ...lesson, passage: holes } });
ok(t.res.isError && t.data.errors.some(x => x.includes('"customer"')) && t.data.correct_shape?.passage, "refused with the words and the shape", t.data);
t = await tool("upsert_lesson", { lesson });
ok(t.data.ok === true, "a lesson with a passage is saved", t.data);
t = await tool("get_content", { id: lesson.id });
const saved = t.data.data?.passage ?? t.data.item?.data?.passage;
ok(saved?.glossary.length === passageExample.glossary.length && saved.text === passageExample.text, "get_content gives the passage back unchanged", t.data);
console.log(`\n${n - failed}/${n} passed`);
process.exit(failed ? 1 : 0);
