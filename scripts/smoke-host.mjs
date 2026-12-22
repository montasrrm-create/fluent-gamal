// Compares a deployed server with a reference one, read-only, then (with a key) runs the upload tools on a temporary draft.
//   node scripts/smoke-host.mjs https://arch.fluent-gamal.pages.dev https://dev.fluent-gamal.pages.dev [admin key file]
// The draft part writes to the database behind the FIRST host: never point it at production.
import { readFileSync } from "node:fs";
const [host, ref, keyFile] = process.argv.slice(2);
if (/^https:\/\/fluent-gamal\./.test(host) && keyFile) throw new Error("not on production");
const key = keyFile && readFileSync(keyFile, "utf8").split(/\r?\n/)[1].trim();
let failed = 0;
const ok = (c, name, extra = "") => { console.log(`${c ? "ok  " : "FAIL"} ${name}${c ? "" : " " + String(extra).slice(0, 400)}`); if (!c) failed++; };
const get = async (base, path, o) => { const r = await fetch(base + path, o); return { status: r.status, type: r.headers.get("content-type"), cache: r.headers.get("cache-control"), body: (await r.text()).replaceAll(base, "<host>") }; };
const same = async (name, path, o) => { const [a, b] = await Promise.all([get(host, path, o), get(ref, path, o)]); ok(JSON.stringify(a) === JSON.stringify(b), `${name} (${a.status})`, JSON.stringify([a, b])); };
const post = (body, headers = {}) => ({ method: "POST", headers: { "content-type": "application/json", ...headers }, body: JSON.stringify(body) });

await same("health", "/api/health");
await same("catalog", "/api/content/catalog");
const { items } = JSON.parse((await get(host, "/api/content/catalog")).body);
for (const i of items.slice(0, 40)) await same(`item ${i.id} ${i.tier}`, `/api/content/item/${i.id}`);
for (const p of ["/api/content/item/zz-p99", "/api/content/me", "/api/me/subscription", "/api/progress", "/mcp"]) await same(p, p);
await same("push: bad token", "/api/push/subscribe", post({ token: "x" }));
await same("check: ai off", "/api/check", post({ mode: "translate", ar: "أنا هنا", ref: "I am here.", answer: "I here" }));
await same("stt: ai off", "/api/stt", { method: "POST", headers: { "content-type": "audio/webm" }, body: new Uint8Array(2000) });
await same("tts: Arabic refused", "/api/tts?text=" + encodeURIComponent("مرحبا"));
const t = await fetch(host + "/api/tts?text=" + encodeURIComponent("Good morning.")), clip = Buffer.from(await t.arrayBuffer());
if (t.status === 503 && clip.toString().includes("ai_quota")) console.log("skip tts clip: today's free Workers AI quota is used up (shared by all hosts)");
else ok(t.status === 200 && t.headers.get("content-type") === "audio/mpeg" && clip.length > 1000, "tts gives a real clip", t.status);
ok((await get(host, "/api/v1/content/catalog")).body === (await get(host, "/api/content/catalog")).body, "/api/v1 = /api");
for (const p of ["/", "/lesson.html?id=hp-01", "/grammar.html", "/review.html", "/practice.html", "/topics.html", "/profile.html", "/start.html"]) await same("page " + p, p);

if (key) {
  const auth = { authorization: "Bearer " + key };
  const rpc = async (base, method, params) => JSON.parse((await get(base, "/mcp", post({ jsonrpc: "2.0", id: 1, method, params }, auth))).body);
  const call = async (name, args = {}, base = host) => { const r = (await rpc(base, "tools/call", { name, arguments: args })).result.content[0].text; try { return JSON.parse(r); } catch { return r; } };
  const names = async b => (await rpc(b, "tools/list")).result.tools.map(x => x.name).sort().join();
  ok(await names(host) === await names(ref), "same tools");
  for (const name of ["get_authoring_guide", "list_tracks", "list_content", "list_subscriptions"]) {
    const [a, b] = await Promise.all([call(name), call(name, {}, ref)]);
    ok(JSON.stringify(a) === JSON.stringify(b), `mcp ${name}`, JSON.stringify([a, b]));
  }
  const guide = await call("get_authoring_guide"), start = guide.indexOf('{\n "id": "hp-p01"');
  let depth = 0, end = start; do { if (guide[end] === "{") depth++; if (guide[end] === "}") depth--; end++; } while (depth);
  const lesson = { ...JSON.parse(guide.slice(start, end)), id: "hp-psmoke", ar: "تجربة السيرفر" };
  try {
    let r = await call("upsert_lesson", { lesson, publish: false });
    ok(r.ok && r.status === "draft" && r.verified, "upload a draft lesson", JSON.stringify(r));
    r = await call("get_content", { id: "hp-psmoke" }); ok(r.data?.ar === lesson.ar, "read it back", JSON.stringify(r));
    r = await call("upsert_lesson", { lesson: { ...lesson, quiz: lesson.quiz.map(q => q.slice(0, 3)) } }); ok(r.ok === false && r.errors.some(e => e.includes("missing explanation")), "an answer without its why is refused", JSON.stringify(r));
    r = await call("move_content", { id: "hp-psmoke", to_track: "br" }); ok(r.ok && r.id === "br-psmoke", "move", JSON.stringify(r));
  } finally { for (const id of ["hp-psmoke", "br-psmoke"]) await call("delete_content", { id }); }
  const left = await call("list_content"); ok(!left.items.some(i => i.id.endsWith("-psmoke")), "the temporary draft is gone");
}
console.log(failed ? `${failed} FAILED` : "all passed"); process.exitCode = failed ? 1 : 0;
