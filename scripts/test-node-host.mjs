// The plain Node host, twice at once on one PostgreSQL (PGlite behind a socket): what one process writes the other reads.
//   node scripts/test-node-host.mjs      (needs a built dist/)
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { EXAMPLE_LESSON } from "../server/modules/authoring/builtin.gen.ts";
import { pokeReminders } from "../server/platform/reminders.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
let passed = 0, failed = 0;
const test = async (name, fn) => {
  try { await fn(); passed++; console.log("ok  ", name); }
  catch (e) { failed++; process.exitCode = 1; console.log("FAIL", name, "\n", e); }
};

const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const b64 = o => Buffer.from(JSON.stringify(o)).toString("base64url");
async function token() {
  const now = Math.floor(Date.now() / 1000);
  const claims = { sub: "u1", email: "u1@example.com", name: "U", email_verified: true, aud: "gamalwebsite", iss: "https://securetoken.google.com/gamalwebsite", iat: now - 10, exp: now + 3600 };
  const head = `${b64({ alg: "RS256", kid: "k1" })}.${b64(claims)}`;
  return `${head}.${Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, new TextEncoder().encode(head))).toString("base64url")}`;
}

const pg = new PGlite();
const socket = new PGLiteSocketServer({ db: pg, port: 0, host: "127.0.0.1", maxConnections: 20 });
let dbPort = 0;
socket.addEventListener("listening", e => { dbPort = e.detail.port; });
await socket.start();
const jwk = JSON.stringify({ ...await crypto.subtle.exportKey("jwk", publicKey), kid: "k1" });
const started = [];
function startHost() {
  const child = spawn(process.execPath, ["--import", "./scripts/lib/fake-google.mjs", "server/platform/node.ts"], {
    cwd: root, stdio: ["ignore", "pipe", "pipe", "ipc"],
    env: { ...process.env, FAKE_JWK: jwk, PORT: "0", HOST: "127.0.0.1", DATABASE_POOL: "3",
      DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${dbPort}/postgres?sslmode=disable` },
  });
  const host = { child, log: "" };
  host.exit = new Promise(done => child.on("exit", done));
  host.ready = new Promise((done, fail) => {
    const read = chunk => { host.log += chunk; const found = /listening on port (\d+)/.exec(host.log); if (found) { host.base = `http://127.0.0.1:${found[1]}`; done(); } };
    child.stdout.on("data", read);
    child.stderr.on("data", read);
    child.on("exit", code => fail(new Error(`host stopped (${code}):\n${host.log}`)));
  });
  started.push(host);
  return host;
}

try {
  const a = startHost(), b = startHost();          // together: both create the tables, one at a time
  await Promise.all([a.ready, b.ready]);
  const get = (host, path, init) => fetch(host.base + path, { redirect: "manual", ...init });
  const json = async (host, path, init) => { const r = await get(host, path, init); return { status: r.status, body: await r.json(), headers: r.headers }; };

  await test("health on both, and the database answers", async () => {
    for (const host of [a, b]) {
      const h = await json(host, "/api/health");
      assert.deepEqual([h.status, h.body.ok, h.body.db, h.body.tts], [200, true, true, false]);
      assert.equal((await json(host, "/healthz")).body.ok, true);
    }
  });
  await test("pages: clean URLs, redirects, 404, cache rules, etag, private files", async () => {
    const home = await get(a, "/");
    assert.equal(home.status, 200);
    assert.match(home.headers.get("content-type"), /text\/html/);
    assert.equal(home.headers.get("cache-control"), "public, max-age=0, must-revalidate");
    assert.equal((await get(a, "/lesson?id=x")).status, 200);
    const old = await get(a, "/lesson.html?id=x");
    assert.deepEqual([old.status, old.headers.get("location")], [308, "/lesson?id=x"]);
    assert.equal((await get(a, "/index.html")).headers.get("location"), "/");
    assert.equal((await get(a, "//evil.test/x.html")).headers.get("location"), "/evil.test/x");
    const missing = await get(a, "/no-such-page");
    assert.equal(missing.status, 404);
    assert.match(await missing.text(), /<html/i);
    assert.equal((await get(a, "/assets/%2e%2e/%2e%2e/package.json")).status, 404);
    assert.equal((await get(a, "/..%2fpackage.json")).status, 404);
    assert.equal((await get(a, "/_headers")).status, 404);
    const asset = "/assets/" + readdirSync(root + "dist/assets").find(f => f.endsWith(".js"));
    const js = await get(a, asset);
    assert.equal(js.headers.get("cache-control"), "public, max-age=31536000, immutable");
    assert.equal((await get(a, "/sw.js")).headers.get("cache-control"), "no-cache");
    assert.equal((await get(a, asset, { headers: { "if-none-match": js.headers.get("etag") } })).status, 304);
    const head = await get(a, asset, { method: "HEAD" });
    assert.deepEqual([head.status, await head.text()], [200, ""]);
    assert.equal((await get(a, "/", { method: "POST" })).status, 405);
  });
  await test("Firebase sign-in helpers are forwarded", async () => {
    const r = await get(a, "/__/auth/handler?x=1");
    assert.deepEqual([r.status, r.headers.get("x-from"), await r.text()], [200, "firebase", "helper:/__/auth/handler?x=1"]);
  });
  const key = randomBytes(24).toString("base64url");
  await pg.query("INSERT INTO admin_keys (key_hash, label, created_at) VALUES ($1, 'test', $2)", [createHash("sha256").update(key).digest("hex"), new Date().toISOString()]);
  const tool = async (host, name, args) => (await json(host, "/mcp", { method: "POST",
    headers: { "content-type": "application/json", authorization: "Bearer " + key },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/call", params: { name, arguments: args } }) })).body;

  await test("a track created and a lesson uploaded on one host show on the other (tracks, catalog, item)", async () => {
    const track = await tool(b, "create_track", { id: "cc", name: "Call Center English", desc: "مكالمات العملاء" });
    assert.ok(!track.result.isError, track.result.content[0].text);
    const { level: _level, ...example } = EXAMPLE_LESSON;          // not a field the upload accepts
    const up = await tool(a, "upsert_lesson", { lesson: { ...example, id: "cc-p01", lvl: "B1" }, tier: "free", publish: true });
    assert.ok(!up.result.isError, up.result.content[0].text);
    const catalog = await json(b, "/api/v1/content/catalog");
    assert.equal(catalog.status, 200);
    assert.match(JSON.stringify(catalog.body), /"cc-p01"/);
    assert.match(JSON.stringify(catalog.body), /Call Center English/);
    assert.equal((await json(b, "/api/content/item/cc-p01")).status, 200);
    const tracks = await tool(a, "list_tracks", {});
    assert.match(tracks.result.content[0].text, /Call Center English/);
  });
  await test("a guest is refused (401), a signed-in save on one host is read on the other", async () => {
    assert.equal((await json(a, "/api/progress")).status, 401);
    assert.equal((await json(b, "/api/v1/content/me")).status, 401);
    const headers = { authorization: "Bearer " + await token(), "content-type": "application/json" };
    const saved = await json(a, "/api/progress", { method: "PUT", headers, body: JSON.stringify({ data: { xp: 50, done: {} } }) });
    assert.deepEqual([saved.status, saved.body.ok], [200, true]);
    const read = await json(b, "/api/progress", { headers });
    assert.equal(read.status, 200);
    assert.match(JSON.stringify(read.body), /"xp":50/);
  });
  await test("error log written by one host is reported by the other", async () => {
    const r = await get(a, "/api/log", { method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ events: [{ code: "js_error", msg: "host-a-broke", page: "/lesson" }] }) });
    assert.ok(r.status < 300, String(r.status));
    await new Promise(done => setTimeout(done, 300));
    assert.match((await tool(b, "error_report", {})).result.content[0].text, /host-a-broke/);
  });
  await test("no AI provider configured: voice refuses, the app says so", async () => {
    assert.equal((await get(a, "/api/tts?text=Hello%20there.")).status, 503);
    assert.equal((await json(a, "/api/stt")).body.available, false);
  });
  await test("the reminder poke reaches the push route", async () => {
    assert.equal(await pokeReminders(a.base), 'run: {"error":"no_fcm_key"}');
    assert.match(await pokeReminders("http://127.0.0.1:1"), /^run failed:/);
  });
  await test("a body over the limit is refused", async () => {
    const r = await get(a, "/api/progress", { method: "PUT", body: "x".repeat(10_000_001) }).then(res => res.status, () => 413);
    assert.equal(r, 413);
  });
  await test("asked to stop, each host closes cleanly", async () => {
    for (const host of [a, b]) host.child.send("shutdown");
    assert.deepEqual(await Promise.all([a.exit, b.exit]), [0, 0]);
  });
} finally {
  for (const { child } of started) if (child.exitCode === null) child.kill();
  await socket.stop();
  await pg.close();
}
console.log(`\n${passed} passed, ${failed} failed`);
