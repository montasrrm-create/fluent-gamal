// Lets the test scripts call the server (server/app.ts) with fake bindings: no network, no Cloudflare account.
// PARITY=<folder of an old checkout with functions/_lib>: every /api and /mcp request ALSO runs on the old server,
// on a copy of the database, and the two answers and the two databases must be the same.
import { mkdirSync, rmSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "../../server/app.ts";
import { fingerprint as fp, cleanPage as cp } from "../../server/modules/errorlog/event.ts";
import { errorLogging, errorlogRepository, errorlogService } from "../../server/modules/errorlog/index.ts";
import { generatedRepository, generatedService } from "../../server/modules/generated/index.ts";
import { d1Database } from "../../server/core/db/d1.ts";
import { HttpError } from "../../server/core/http/errors.ts";
import { Hono } from "#hono";
import * as speech from "../../server/modules/speech/tts.text.ts";
import * as answer from "../../server/modules/feedback/answer.ts";
import { parseVerdict } from "../../server/modules/feedback/verdict.ts";

export { validateArticle, exampleArticle, validateLab, exampleLab, validateLesson, validateGrammar, exampleLesson, exampleGrammar, sizeError, bidiLint, bidiFix, normalizeText as normalizeBidi, normalizeContent } from "../../server/modules/authoring/index.ts";
export { BIDI_VER } from "../../server/modules/authoring/text/normalize.ts";
export { EXAMPLE_GRAMMAR } from "../../server/modules/authoring/builtin.gen.ts";
export { ICON_NAMES, TRACK_ICONS } from "../../server/modules/tracks/index.ts";
import { TTS_MODEL } from "../../server/core/ai/cloudflare.ts";
export { STT_MODELS, TEXT_MODELS as MODELS, TTS_VOICE } from "../../server/core/ai/cloudflare.ts";
export { cleanText, MAX_BYTES } from "../../server/modules/speech/stt.service.ts";
export { messages } from "../../server/modules/feedback/prompt.ts";
export const { TTS_VERSION, MAX_CHARS, normalizeText } = speech, { loose } = answer;
export const parseReply = parseVerdict, fingerprint = fp, cleanPage = cp;

const context = waitUntil => ({ waitUntil: waitUntil ?? (p => { Promise.resolve(p).catch(() => {}); }), passThroughOnException() {} });

// ---------- parity with the old server ----------
const OLD = process.env.PARITY;
const old = OLD && await (async () => {
  const load = f => import(pathToFileURL(`${OLD}/functions/${f}`));
  return { mcp: (await load("_lib/mcp.js")).onRequest, content: await load("_lib/content-api.js"), api: (await load("api/[[path]].js")).onRequest };
})();
export const parity = { compared: 0, different: [] };
const DIR = new URL("../../.parity/", import.meta.url);
let copies = 0;
function copyOf(env) {
  if (!env.DB?._db) return env;
  mkdirSync(DIR, { recursive: true });
  const file = new URL(`${process.pid}-${copies++}.db`, DIR);
  const path = decodeURIComponent(file.pathname).replace(/^\/([A-Za-z]:)/, "$1");
  env.DB._db.exec(`VACUUM INTO '${path}'`);
  const db = new DatabaseSync(path);
  const stmt = (sql, args = []) => ({
    bind: (...a) => stmt(sql, a.map(v => v === undefined ? null : v)),
    first: async () => { const r = db.prepare(sql).get(...args); return r ? { ...r } : null; },
    all: async () => ({ results: db.prepare(sql).all(...args).map(r => ({ ...r })) }),
    run: async () => ({ meta: { changes: Number(db.prepare(sql).run(...args).changes) } }),
  });
  return { ...env, DB: { prepare: s => stmt(s), batch: async l => { const o = []; for (const s of l) o.push(await s.run()); return o; }, _db: db },
    done: () => { db.close(); rmSync(path, { force: true }); } };
}
// moments and random ids differ between two runs; everything else must not
const steady = s => s.replace(/\d{4}-\d\d-\d\dT[\d:.]+Z/g, "<time>").replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f-]{22,}/g, "<uuid>");
/** key order does not matter to any client */
const sorted = v => Array.isArray(v) ? v.map(sorted) : v && typeof v === "object" ? Object.fromEntries(Object.keys(v).sort().map(k => [k, sorted(v[k])])) : v;
const text = o => steady(JSON.stringify(sorted(o)));
const tables = db => Object.fromEntries(db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all()
  .map(({ name }) => [name, db.prepare(`SELECT * FROM "${name}"`).all()]).filter(([, rows]) => rows.length));
const readable = async res => {
  const o = await res.clone().text().then(t => { try { return JSON.parse(t); } catch { return t; } });
  const open = v => { try { return JSON.parse(v); } catch { return v; } };
  if (o?.result?.tools) o.result.tools.sort((a, b) => a.name < b.name ? -1 : 1);
  if (o?.result?.content) o.result.content = o.result.content.map(c => open(c.text));
  return { status: res.status, body: o, cache: res.headers.get("cache-control"), cors: res.headers.get("access-control-allow-origin") };
};
async function both(request, env, over, runOld) {
  const next = req => createApp(over).fetch(req, env, context());
  if (!old) return next(request);
  const copy = copyOf(env), res0 = await runOld(request.clone(), copy), res = await next(request);
  await new Promise(r => setTimeout(r, 0));
  const a = { answer: await readable(res0), db: copy.DB?._db ? tables(copy.DB._db) : null }, b = { answer: await readable(res), db: env.DB?._db ? tables(env.DB._db) : null };
  for (const x of [a, b]) if (x.db) { delete x.db.errors; delete x.db.sqlite_sequence; }          // the old test entry skips the logging middleware
  copy.done?.();
  parity.compared++;
  if (text(a) !== text(b)) parity.different.push({ url: request.url, a: text(a), b: text(b) });
  return res;
}
process.on("exit", () => {
  if (!old) return;
  console.log(`parity: ${parity.compared} requests compared, ${parity.different.length} different`);
  for (const { url, a, b } of parity.different) {
    const x = a, y = b; let i = 0;
    while (x[i] === y[i]) i++;
    console.log(`  ${url} @${i}\n    old: ${x.slice(Math.max(0, i - 80), i + 200)}\n    new: ${y.slice(Math.max(0, i - 80), i + 200)}`);
  }
  if (parity.different.length) process.exitCode = 1;
});

// ---------- entries with the shape the tests use ----------
export const mcp = ({ request, env }) => both(request, env, {}, (r, e) =>
  old.mcp({ request: r, env: e, params: { path: new URL(r.url).pathname.split("/").slice(2) } }));
export const api = ({ request, env }) => both(request, env, {}, (r, e) =>
  old.api({ request: r, env: e, params: { path: new URL(r.url).pathname.split("/").slice(2) } }));
export const contentRoute = (sub, request, env, verify) => both(request, env, { verifyToken: verify }, (r, e) => old.content.contentRoute(sub, r, e, verify));
export const subscriptionRoute = (request, env, verify) => both(request, env, { verifyToken: verify }, (r, e) => old.content.subscriptionRoute(r, e, verify));
export const logApi = ({ request, env, waitUntil }) => createApp().fetch(request, env, context(waitUntil));

async function withCache(request, env, { cache, waitUntil } = {}) {
  globalThis.caches = { default: cache ?? undefined };
  return createApp().fetch(request, env, context(waitUntil));
}
export const handleTts = withCache, handleCheck = withCache, handleStt = withCache;

/** a refusal as {error, status}, a pass as {text} / {input} */
const outcome = (work, key) => { try { return { [key]: work() }; } catch (e) { if (e instanceof HttpError) return { error: e.code, status: e.status }; throw e; } };
export const validateText = raw => outcome(() => speech.speakable(raw), "text");
export const validateAnswer = body => outcome(() => answer.readAnswer(body), "input");
export async function cacheKey(origin, { voice, text: t }) { const k = await speech.clipKeys(origin, TTS_MODEL, voice, t); return { url: k.edge, r2: k.bucket, db: k.store }; }

const logOf = env => errorlogService(env.DB ? errorlogRepository(d1Database(env.DB)) : null);
export const logEvents = (env, events, { source = "client", uid = null } = {}) => logOf(env).log(events, source, uid);
export const errorReport = (env, o) => logOf(env).report(o), errorEvents = (env, o) => logOf(env).events(o);
export const withErrorLog = handler => ({ request, env, waitUntil }) => {
  const app = new Hono();
  app.use(async (c, next) => { c.set("services", { errorlog: logOf(env) }); await next(); });
  app.use(errorLogging());
  app.all("*", () => handler());
  app.onError(() => new Response(JSON.stringify({ error: "server_error" }), { status: 500 }));
  return app.fetch(request, env, context(waitUntil));
};

const storeOf = env => generatedService(env.DB ? generatedRepository(d1Database(env.DB)) : null);
export const storeGet = (env, k) => storeOf(env).get(k), storePut = (env, k, kind, b) => storeOf(env).put(k, kind, b);
export const storeGetJson = (env, k) => storeOf(env).getJson(k), storePutJson = (env, k, kind, v) => storeOf(env).putJson(k, kind, v);
