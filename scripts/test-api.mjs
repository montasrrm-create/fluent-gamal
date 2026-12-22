// Tests for the client API (/api/*, /api/v1/*): real signed tokens, progress sync, reminders, errors. No network: Google is faked.
//   node scripts/test-api.mjs            PARITY=<old checkout> node scripts/test-api.mjs   also compares with the old server
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { api, parity } from "./lib/server.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
let n = 0, failed = 0;
const ok = (c, name, extra) => { n++; if (c) console.log("  ok   " + name); else { failed++; console.log("  FAIL " + name + (extra !== undefined ? "\n       " + JSON.stringify(extra).slice(0, 500) : "")); } };
Math.random = () => 0.42;                     // the reminder text is picked at random: both servers must pick the same one

// ---------- fake Google ----------
const { publicKey, privateKey } = await crypto.subtle.generateKey({ name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" }, true, ["sign", "verify"]);
const jwk = { ...await crypto.subtle.exportKey("jwk", publicKey), kid: "k1" };
const pem = Buffer.from(await crypto.subtle.exportKey("pkcs8", privateKey)).toString("base64").match(/.{1,64}/g).join("\n");
const FCM = JSON.stringify({ project_id: "p", client_email: "a@p.test", token_uri: "https://oauth2.googleapis.com/token", private_key: `-----BEGIN PRIVATE KEY-----\n${pem}\n-----END PRIVATE KEY-----\n` });
const sent = [];
globalThis.fetch = async (url, o) => {
  const u = String(url), J = (b, s = 200) => new Response(JSON.stringify(b), { status: s });
  if (u.includes("/jwk/")) return J({ keys: [jwk] });
  if (u.includes("oauth2.googleapis.com")) return J({ access_token: "at", expires_in: 3600 });
  if (u.includes("fcm.googleapis.com")) { const m = JSON.parse(o.body).message; sent.push(m); return m.token.startsWith("gone") ? J({ error: "UNREGISTERED" }, 404) : J({ name: "x" }); }
  throw new Error("unexpected network call: " + u);
};
const b64 = o => Buffer.from(typeof o === "string" ? o : JSON.stringify(o)).toString("base64url");
async function token(claims = {}, header = { alg: "RS256", kid: "k1" }) {
  const now = Math.floor(Date.now() / 1000), p = { sub: "u1", email: "u1@example.com", name: "U", email_verified: true, aud: "gamalwebsite", iss: "https://securetoken.google.com/gamalwebsite", iat: now - 10, exp: now + 3600, ...claims };
  const head = `${b64(header)}.${b64(p)}`;
  return `${head}.${Buffer.from(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, new TextEncoder().encode(head))).toString("base64url")}`;
}

function fakeD1() {
  const db = new DatabaseSync(":memory:");
  for (const m of ["0001_init.sql", "0002_push.sql", "0003_content.sql"]) db.exec(readFileSync(root + "migrations/" + m, "utf8"));
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a.map(v => v === undefined ? null : v)),
    first: async () => { const r = db.prepare(sql).get(...args); return r ? { ...r } : null; },
    all: async () => ({ results: db.prepare(sql).all(...args).map(r => ({ ...r })) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  });
  return { prepare: s => stmt(s), batch: async l => { const o = []; for (const s of l) o.push(await s.run()); return o; }, _db: db };
}
const env = { DB: fakeD1(), FCM_SERVICE_ACCOUNT: FCM };
async function call(method, path, body, { auth, e = env } = {}) {
  const headers = { "content-type": "application/json", ...(auth ? { authorization: "Bearer " + auth } : {}) };
  const res = await api({ request: new Request("https://h.test/api/" + path, { method, headers, ...(body === undefined ? {} : { body: typeof body === "string" ? body : JSON.stringify(body) }) }), env: e });
  return { status: res.status, body: await res.json().catch(() => null) };
}

console.log("health and errors");
let r = await call("GET", "health");
ok(r.body.ok && r.body.db && r.body.auth && !r.body.tts, "health", r.body);
r = await call("GET", "progress", undefined, { e: {} });
ok(r.status === 503 && r.body.error === "not_configured", "no database -> 503 not_configured", r);
r = await call("GET", "health", undefined, { e: {} });
ok(r.status === 200 && r.body.db === false, "health still answers without a database");

console.log("sign-in");
const T = await token();
for (const [name, bad] of [["no token", ""], ["garbage", "a.b.c"], ["other project", await token({ aud: "x" })], ["expired", await token({ exp: 5 })], ["changed payload", T.split(".").map((p, i) => i === 1 ? b64({ sub: "admin" }) : p).join(".")], ["unknown key", await token({}, { alg: "RS256", kid: "zz" })]]) {
  r = await call("GET", "progress", undefined, { auth: bad });
  ok(r.status === 401 && r.body.error === "unauthorized", `${name} -> 401`, r);
}

console.log("progress");
r = await call("GET", "progress", undefined, { auth: T });
ok(r.status === 200 && r.body.data === null, "a new account has no progress");
ok(env.DB._db.prepare("SELECT email FROM users WHERE id='u1'").get().email === "u1@example.com", "the visit is recorded");
r = await call("PUT", "progress", { data: { xp: 10, days: ["2026-12-01"], done: { "hp-01": { at: 1 } } } }, { auth: T });
ok(r.status === 200 && r.body.ok, "saved", r);
r = await call("PUT", "progress", { data: { xp: 5, days: ["2026-12-02"], done: { "hp-02": { at: 2 } } } }, { auth: T });
r = await call("GET", "progress", undefined, { auth: T });
ok(r.body.data && JSON.stringify(r.body.data).includes("hp-01") && JSON.stringify(r.body.data).includes("hp-02"), "two devices are merged, nothing is lost", r.body);
ok((await call("PUT", "progress", "{oops", { auth: T })).body.error === "bad_json", "broken JSON refused");
ok((await call("PUT", "progress", { data: [] }, { auth: T })).body.error === "bad_body", "wrong shape refused");
ok((await call("PUT", "progress", { data: { x: "a".repeat(600000) } }, { auth: T })).status === 413, "too large refused");
ok((await call("GET", "nothing-here", undefined, { auth: T })).status === 404, "unknown path -> 404");

console.log("subscription and content");
r = await call("GET", "me/subscription", undefined, { auth: T });
ok(r.status === 200 && r.body.plan === "free", "plan of a signed-in user", r);
r = await call("GET", "content/me", undefined, { auth: T });
ok(r.status === 200 && r.body.plan === "free", "content/me", r);
ok((await call("GET", "content/item/zz-p99")).status === 404, "missing item -> 404");
ok((await call("GET", "content/item/BAD_ID")).status === 404, "bad id -> 404");
ok((await call("POST", "content/catalog", {})).status === 405, "content is read only");

console.log("reminders");
const D = "device-token-0123456789-abcdef", now = new Date(), today = now.toISOString().slice(0, 10);
const daysAgo = d => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
ok((await call("POST", "push/subscribe", { token: "short" })).body.error === "bad_token", "bad device token refused");
ok((await call("POST", "push/subscribe", { token: D, tz: "Mars/Base" })).body.error === "bad_body", "bad time zone refused");
ok((await call("POST", "push/subscribe", { token: D, tz: "UTC", remindMin: 5000 })).body.error === "bad_body", "bad minute refused");
r = await call("POST", "push/subscribe", { token: D, tz: "Africa/Cairo", streak: 3, lastActiveDay: daysAgo(1) }, { auth: T });
ok(r.body?.ok && env.DB._db.prepare("SELECT * FROM push_devices").all().length === 1, "subscribed", r);
ok((await call("POST", "push/activity", { token: D, day: "x", min: 5 })).body.error === "bad_body", "bad day refused");
ok((await call("POST", "push/activity", { token: D, day: today, min: 900, streak: 4 })).body.ok, "practice of the day");
ok((await call("POST", "push/activity", { token: "unknown-device-token-000000", day: today, min: 9 })).body.error === "unknown_device", "unknown device");
ok((await call("POST", "push/settings", { token: D, enabled: true, remindMin: 600 })).body.ok, "settings: fixed time");
ok((await call("POST", "push/settings", { token: D, enabled: false })).body.ok, "settings: off");
ok((await call("POST", "push/test", { token: D })).body.res === "ok", "test message");
ok((await call("POST", "push/test", { token: D })).status === 429, "test message at most once a minute");
/** a time zone where it is this hour now, whenever the test runs */
const zoneAt = hour => { const o = (hour - now.getUTCHours() + 36) % 24 - 12; return o === 0 ? "UTC" : `Etc/GMT${o > 0 ? "-" : "+"}${Math.abs(o)}`; };
const dayIn = (tz, back) => new Date(Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(now)) - back * 864e5).toISOString().slice(0, 10);
const NOON = zoneAt(13), NIGHT = zoneAt(21);
let mark = sent.length;
for (const [i, away] of [0, 1, 2, 3, 5, 7, 14, 30, 60].entries())
  await call("POST", "push/subscribe", { token: `${i === 3 ? "gone" : "dev"}-${i}-0123456789-abcdefgh`, tz: NOON, remindMin: 600, streak: 9 - i, lastActiveDay: dayIn(NOON, away) });
await call("POST", "push/subscribe", { token: "saver-0123456789-abcdefgh", tz: NIGHT, remindMin: 600, streak: 12, lastActiveDay: dayIn(NIGHT, 1) });
env.DB._db.prepare("UPDATE push_devices SET last_sent_day = ?, sent_today = 1, last_template = 'daily-x' WHERE token LIKE 'saver%'").run(dayIn(NIGHT, 0));
r = await call("POST", "push/run", {});
ok(r.status === 200 && r.body.checked === 10 && r.body.sent === 8 && r.body.gone === 1 && r.body.errors === 0, "the scheduled run", r.body);
console.log(`       sent ${r.body.sent}, removed ${r.body.gone}`);
r = await call("POST", "push/run", {});
ok(r.body.sent === 0, "a second run sends nothing twice", r.body);
if (process.env.PARITY) {                     // per request the old server sent first, then the new one, the same messages
  const all = sent.slice(mark).map(m => JSON.stringify(m)), half = all.length / 2;
  ok(half > 0 && all.slice(0, half).join() === all.slice(half).join(), `both servers sent the same ${half} messages`, all);
}
ok((await call("POST", "push/run", {}, { e: { DB: env.DB } })).body.error === "no_fcm_key", "no push key -> says so");
ok((await call("POST", "push/unsubscribe", { token: D })).body.ok, "unsubscribed");
ok((await call("POST", "push/nothing", { token: "dev-0-0123456789-abcdefgh" })).status === 404, "unknown reminder path -> 404");

console.log("versioned paths for the apps");
if (!process.env.PARITY) {
  r = await call("GET", "v1/progress", undefined, { auth: T });
  ok(r.status === 200 && r.body.data, "/api/v1/progress = /api/progress");
  ok((await call("GET", "v1/content/catalog")).body.items, "/api/v1/content/catalog");
}
console.log(`\n${n - failed}/${n} passed`);
if (failed || parity.different.length) process.exitCode = 1;
