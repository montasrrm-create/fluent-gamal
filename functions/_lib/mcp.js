// MCP server (Streamable HTTP, stateless): JSON-RPC 2.0 over POST, answers with application/json.
// Lets any AI chat (Claude.ai custom connector, ChatGPT, Claude Code, ...) write and upload lessons / grammar units.
// Auth = an admin key (admin_keys table stores only its SHA-256), given as
//   Authorization: Bearer <key>   or   /mcp/<key>   or   /mcp?key=<key>   (many chat UIs only accept a URL)
import { contentDb, subsDb } from "./db.js";
import { checkAdminKey } from "./content-api.js";
import { validateLesson, validateGrammar, metaOf, sizeError, authoringGuide, grammarIdRe } from "./content.js";
import { TRACKS_INFO, BUILTIN_LESSONS, BUILTIN_GRAMMAR } from "./builtin-ids.js";
import { errorReport, errorEvents, KEEP_DAYS } from "./errlog.js";

export const PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_INFO = { name: "fluentvibes-content", title: "FluentVibes content", version: "1.0.0" };
const INSTRUCTIONS = "Write and upload English lessons and grammar units (also tests) for FluentVibes, an app for Egyptian Arabic speakers. " +
  "Always call get_authoring_guide first and follow it exactly; then list_content to avoid duplicates. Uploads are drafts unless publish:true. " +
  "The owner also manages Pro subscriptions here (grant_pro / revoke_pro / list_subscriptions) by the learner's Google email, " +
  "and watches what breaks for learners with error_report (problems grouped, most widespread first) and error_events (the raw events of one problem).";

const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "POST, GET, OPTIONS",
  "access-control-allow-headers": "content-type, authorization, accept, mcp-protocol-version, mcp-session-id, last-event-id",
  "access-control-expose-headers": "mcp-session-id, mcp-protocol-version",
  "access-control-max-age": "86400",
};
const reply = (body, status = 200, extra = {}) => new Response(body == null ? null : JSON.stringify(body), {
  status, headers: { ...CORS, "cache-control": "no-store", ...(body == null ? {} : { "content-type": "application/json" }), ...extra } });
const rpcErr = (id, code, message, data) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message, ...(data ? { data } : {}) } });

// ---------- tools ----------
const STR = d => ({ type: "string", description: d });
const ID = { type: "string", description: "Content id, e.g. hp-p01 or g-p-mixed-cond." };
const UPSERT_OPTS = {
  publish: { type: "boolean", description: "true = publish now (visible to learners). false = make it a draft. Omit = new items are drafts, existing items keep their status." },
  tier: { type: "string", enum: ["free", "pro"], description: "Plan. Omit = new items are 'pro', existing items keep their tier." },
  sort: { type: "integer", description: "Order inside its track (after the built-in items). Omit = append at the end / keep." },
};
const RO = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
export const TOOLS = [
  { name: "get_authoring_guide", title: "Authoring guide (call first)",
    description: "CALL THIS FIRST. Returns the full schema and rules for lessons and grammar units (tests/exams are grammar units with mixed items), the house style (Egyptian Arabic explanations, original stories, A2-B1, no emoji, allowed HTML) and one complete real example of each.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: RO },
  { name: "list_tracks", title: "List tracks",
    description: "The themes (tracks) lessons and grammar units belong to, with the built-in lessons and grammar units in each (titles, so you do not repeat a topic).",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: RO },
  { name: "list_content", title: "List uploaded content",
    description: "Uploaded (AI-authored) lessons and grammar units with status (draft/published), tier (free/pro) and order. Filters are optional.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      kind: { type: "string", enum: ["lesson", "grammar"] }, track: STR("Track id, e.g. hp"), status: { type: "string", enum: ["draft", "published"] } } },
    annotations: RO },
  { name: "get_content", title: "Get one uploaded item",
    description: "Full stored object of an uploaded lesson or grammar unit (drafts included), e.g. to edit it and upload again.",
    inputSchema: { type: "object", properties: { id: ID }, required: ["id"], additionalProperties: false }, annotations: RO },
  { name: "upsert_lesson", title: "Create or replace a lesson",
    description: "Validate and save a lesson object (shape in get_authoring_guide; id like hp-p01). Invalid objects are rejected with a list of exact problems — fix them all and call again with the full object. Returns a preview URL.",
    inputSchema: { type: "object", additionalProperties: false, required: ["lesson"], properties: {
      lesson: { type: "object", description: "The lesson: {id, ar, min, lvl?, intro?, drill?, words, story:{title,text}, note?, gaps, quiz, order?, shadow?, mission?}. See get_authoring_guide." },
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: "upsert_grammar_unit", title: "Create or replace a grammar unit / test",
    description: "Validate and save a grammar unit (also used for tests/exams: mix items from several rules). Shape in get_authoring_guide; id like g-p-mixed-cond. Invalid objects are rejected with exact problems. Returns a preview URL.",
    inputSchema: { type: "object", additionalProperties: false, required: ["unit"], properties: {
      unit: { type: "object", description: "The unit: {id, t, lvl, en, ar, hook, rule, ex?, items:[[\"sentence with {answer}\", [wrong options], \"Arabic meaning\", \"tip?\"], ...]}. See get_authoring_guide." },
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: "set_status", title: "Publish / unpublish",
    description: "Set an uploaded item to 'published' (learners see it) or 'draft' (hidden).",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "status"], properties: { id: ID, status: { type: "string", enum: ["draft", "published"] } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: "set_tier", title: "Free / Pro",
    description: "Set an uploaded item's plan: 'free' (everyone) or 'pro' (paid users only).",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "tier"], properties: { id: ID, tier: { type: "string", enum: ["free", "pro"] } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: "delete_content", title: "Delete an uploaded item",
    description: "Permanently delete an uploaded lesson or grammar unit. Only do this when the owner explicitly asked. Prefer set_status draft to hide something.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: { id: ID } },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false } },
  { name: "grant_pro", title: "Give Pro to an email",
    description: "Grant the Pro plan to a learner's Google email for 1-12 months (the owner sells Pro manually, e.g. over WhatsApp). Works even if they have not signed up yet: it applies when they sign in with that email. Extending stacks: the new period starts when the current one ends.",
    inputSchema: { type: "object", additionalProperties: false, required: ["email", "months"], properties: {
      email: STR("The learner's Google account email."), months: { type: "integer", minimum: 1, maximum: 12, description: "Number of months, 1-12." },
      note: STR("Owner's private note, e.g. payment reference. Not shown to the learner.") } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false } },
  { name: "revoke_pro", title: "Remove Pro from an email",
    description: "End all active and upcoming Pro periods of this email now (history is kept). Only when the owner explicitly asked.",
    inputSchema: { type: "object", additionalProperties: false, required: ["email"], properties: { email: STR("The learner's email."), note: STR("Reason (private).") } },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false } },
  { name: "list_subscriptions", title: "List Pro subscriptions",
    description: "Subscription periods (email, months, starts_at, ends_at, note, revoked_at, active). Optional filters: email, active.",
    inputSchema: { type: "object", additionalProperties: false, properties: { email: STR("Only this email."), active: { type: "boolean", description: "true = only the period running now, false = ended, revoked or upcoming (stacked) periods." } } },
    annotations: RO },
  { name: "error_report", title: "Errors learners hit (grouped)",
    description: "Every failure learners meet is logged automatically: browser JavaScript errors, unknown pages, mic/recording and speech-to-text failures (mic_*), AI correction failures (check_*), voice (tts_*), lessons that fail to load (lesson_*), sign-in and sync problems (auth_*, sync_*), and every failed server answer or crash (server_*, incl. 401/403/404/5xx). " +
      "This returns them grouped by problem (fp = fingerprint), sorted by how many devices were affected, with event counts, signed-in users affected, first/last seen, an example message and page, plus totals and a per-day trend. " +
      "Use it to find what breaks most and problems nobody reported. Then call error_events with an fp for details (stack, browser, times). code accepts * as wildcard, e.g. mic_* or server_*.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      days: { type: "integer", minimum: 1, maximum: KEEP_DAYS, description: "Look back this many days (default 7, max 90)." },
      source: { type: "string", enum: ["client", "server"], description: "Only browser-side or only server-side errors." },
      code: STR("Only this error code, * = wildcard (e.g. mic_*, check_ai_quota, server_*)."),
      limit: { type: "integer", minimum: 1, maximum: 100, description: "Groups to return (default 20)." } } },
    annotations: RO },
  { name: "error_events", title: "Error events (details)",
    description: "Raw logged error events, newest first: time, code, message, stack, page, repeats (n), uid (only when signed in), device id, browser (ua) and site version. Filter by fp (from error_report) or by uid; with no filter, the latest events of everything.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      fp: STR("Fingerprint of one problem, from error_report."), uid: STR("Only this learner (Firebase uid)."),
      days: { type: "integer", minimum: 1, maximum: KEEP_DAYS, description: "Look back this many days (default 7)." },
      limit: { type: "integer", minimum: 1, maximum: 200, description: "Events to return (default 30)." } } },
    annotations: RO },
];

const normEmail = e => typeof e === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim()) ? e.trim().toLowerCase() : null;
const text = (o, isError = false) => ({ content: [{ type: "text", text: typeof o === "string" ? o : JSON.stringify(o, null, 1) }], ...(isError ? { isError: true } : {}) });
const previewUrl = (origin, kind, id) => kind === "lesson" ? `${origin}/lesson.html?id=${id}&preview=1` : `${origin}/grammar.html?u=${id}&preview=1`;
const PREVIEW_NOTE = "Drafts open only in a browser that has the admin key: open the preview URL once with &key=<admin key> appended (it is remembered there).";

async function upsert(env, origin, kind, obj, args) {
  const C = contentDb(env);
  if (typeof obj === "string") { try { obj = JSON.parse(obj); } catch { return text({ ok: false, errors: [`${kind}: must be a JSON object, not a string`] }, true); } }
  const v = kind === "lesson" ? validateLesson(obj) : validateGrammar(obj);
  const big = v.ok && sizeError(obj);
  if (big) v.errors.push(big);
  if (args.tier !== undefined && !["free", "pro"].includes(args.tier)) v.errors.push(`tier: must be "free" or "pro"`);
  if (args.sort !== undefined && !(Number.isInteger(args.sort) && Math.abs(args.sort) < 1e6)) v.errors.push(`sort: must be an integer`);
  if (args.publish !== undefined && typeof args.publish !== "boolean") v.errors.push(`publish: must be true or false`);
  if (kind === "lesson" && v.errors.length === 0 && obj.drill && grammarIdRe.test(obj.drill)) {
    const g = await C.get(obj.drill);
    if (!g || g.kind !== "grammar") v.errors.push(`drill: no uploaded grammar unit "${obj.drill}" — upload it first or use a built-in id`);
  }
  if (v.errors.length) return text({ ok: false, errors: v.errors, hint: "Fix every error above and send the full object again. See get_authoring_guide." }, true);

  const existing = await C.get(obj.id);
  if (existing && existing.kind !== kind) return text({ ok: false, errors: [`id: "${obj.id}" is already used by a ${existing.kind}`] }, true);
  const meta = metaOf(kind, obj);
  const row = {
    id: obj.id, ...meta,
    tier: args.tier ?? existing?.tier ?? "pro",
    status: args.publish === true ? "published" : args.publish === false ? "draft" : existing?.status ?? "draft",
    sort: args.sort ?? existing?.sort ?? await C.nextSort(kind, meta.track),
    data: JSON.stringify(obj),
  };
  await C.upsert(row);
  return text({ ok: true, id: row.id, kind, created: !existing, status: row.status, tier: row.tier, sort: row.sort,
    preview_url: previewUrl(origin, kind, row.id), ...(row.status === "draft" ? { note: PREVIEW_NOTE } : {}) });
}

async function callTool(env, origin, name, a) {
  const C = contentDb(env);
  a = a || {};
  switch (name) {
    case "get_authoring_guide": return text(authoringGuide(origin));
    case "list_tracks": return text(TRACKS_INFO.map(t => ({ ...t,
      builtin_lessons: BUILTIN_LESSONS.filter(l => l.id.startsWith(t.id + "-")),
      builtin_grammar_units: BUILTIN_GRAMMAR.filter(g => g.t === t.id) })));
    case "list_content": {
      const items = await C.list({ kind: a.kind ?? null, track: a.track ?? null, status: a.status ?? null });
      return text({ count: items.length, items });
    }
    case "get_content": {
      const r = typeof a.id === "string" && await C.get(a.id);
      if (!r) return text({ ok: false, error: `no uploaded item "${a.id}"` }, true);
      return text({ ...r, data: JSON.parse(r.data), preview_url: previewUrl(origin, r.kind, r.id) });
    }
    case "upsert_lesson": return upsert(env, origin, "lesson", a.lesson, a);
    case "upsert_grammar_unit": return upsert(env, origin, "grammar", a.unit, a);
    case "set_status": {
      if (!["draft", "published"].includes(a.status)) return text({ ok: false, error: `status must be "draft" or "published"` }, true);
      const n = typeof a.id === "string" ? await C.setStatus(a.id, a.status) : 0;
      return n ? text({ ok: true, id: a.id, status: a.status }) : text({ ok: false, error: `no uploaded item "${a.id}"` }, true);
    }
    case "set_tier": {
      if (!["free", "pro"].includes(a.tier)) return text({ ok: false, error: `tier must be "free" or "pro"` }, true);
      const n = typeof a.id === "string" ? await C.setTier(a.id, a.tier) : 0;
      return n ? text({ ok: true, id: a.id, tier: a.tier }) : text({ ok: false, error: `no uploaded item "${a.id}"` }, true);
    }
    case "grant_pro": {
      const email = normEmail(a.email);
      const errs = [];
      if (!email) errs.push("email: must be a valid email address");
      if (!Number.isInteger(a.months) || a.months < 1 || a.months > 12) errs.push("months: must be an integer from 1 to 12");
      if (a.note !== undefined && (typeof a.note !== "string" || a.note.length > 500)) errs.push("note: string up to 500 characters");
      if (errs.length) return text({ ok: false, errors: errs }, true);
      const row = await subsDb(env).grant(email, a.months, a.note);
      const act = await subsDb(env).active(row.user_id, email);
      return text({ ok: true, granted: row, pro_until: act.length ? act[act.length - 1].ends_at : row.ends_at,
        signed_up: !!row.user_id, ...(row.user_id ? {} : { note: "No account with this email yet; Pro starts counting now and applies when they sign in with this Google email." }) });
    }
    case "revoke_pro": {
      const email = normEmail(a.email);
      if (!email) return text({ ok: false, errors: ["email: must be a valid email address"] }, true);
      const n = await subsDb(env).revoke(email, typeof a.note === "string" ? a.note.slice(0, 500) : null);
      return text({ ok: true, email, revoked_periods: n });
    }
    case "list_subscriptions": {
      const email = a.email === undefined ? null : normEmail(a.email);
      if (a.email !== undefined && !email) return text({ ok: false, errors: ["email: must be a valid email address"] }, true);
      const t = new Date().toISOString();
      const rows = await subsDb(env).list({ email, active: typeof a.active === "boolean" ? a.active : null });
      return text({ count: rows.length, items: rows.map(x => ({ ...x, active: !x.revoked_at && x.ends_at > t && x.starts_at <= t })) });
    }
    case "error_report": return text(await errorReport(env, { days: a.days, source: ["client", "server"].includes(a.source) ? a.source : null,
      code: typeof a.code === "string" && a.code ? a.code.slice(0, 60) : null, limit: a.limit }));
    case "error_events": {
      const rows = await errorEvents(env, { fp: typeof a.fp === "string" ? a.fp.slice(0, 32) : null, uid: typeof a.uid === "string" ? a.uid.slice(0, 128) : null, days: a.days, limit: a.limit });
      return text({ count: rows.length, items: rows });
    }
    case "delete_content": {
      const n = typeof a.id === "string" ? await C.remove(a.id) : 0;
      return n ? text({ ok: true, deleted: a.id }) : text({ ok: false, error: `no uploaded item "${a.id}"` }, true);
    }
  }
  return null;
}

async function handleOne(msg, env, origin) {
  if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return rpcErr(msg && msg.id, -32600, "Invalid Request");
  const isNote = !("id" in msg);
  const { id, method, params = {} } = msg;
  if (isNote) return null;                                     // notifications/initialized, notifications/cancelled, ...
  try {
    switch (method) {
      case "initialize": {
        const asked = params && params.protocolVersion;
        return { jsonrpc: "2.0", id, result: {
          protocolVersion: PROTOCOL_VERSIONS.includes(asked) ? asked : PROTOCOL_VERSIONS[0],
          capabilities: { tools: { listChanged: false } }, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS } };
      }
      case "ping": return { jsonrpc: "2.0", id, result: {} };
      case "tools/list": return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
      case "resources/list": return { jsonrpc: "2.0", id, result: { resources: [] } };
      case "resources/templates/list": return { jsonrpc: "2.0", id, result: { resourceTemplates: [] } };
      case "prompts/list": return { jsonrpc: "2.0", id, result: { prompts: [] } };
      case "tools/call": {
        const r = await callTool(env, origin, params && params.name, params && params.arguments);
        return r ? { jsonrpc: "2.0", id, result: r } : rpcErr(id, -32602, `Unknown tool: ${params && params.name}`);
      }
    }
    return rpcErr(id, -32601, `Method not found: ${method}`);
  } catch (e) {
    return rpcErr(id, -32603, "Internal error: " + (e && e.message || e));
  }
}

/** Pages Function entry: functions/mcp/index.js (/mcp) and functions/mcp/[[path]].js (/mcp/<key>) */
export async function onRequest({ request, env, params }) {
  if (request.method === "OPTIONS") return reply(null, 204);
  if (request.method !== "POST") return reply(rpcErr(null, -32000, "Method not allowed: this server is stateless, use POST (no SSE stream)."), 405, { allow: "POST, OPTIONS" });
  if (!env.DB) return reply(rpcErr(null, -32000, "Database not configured"), 503);

  const url = new URL(request.url);
  const segs = [].concat(params && params.path || []).filter(Boolean);
  const keys = [(request.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim(),
    segs.length ? segs[segs.length - 1] : "", url.searchParams.get("key") || ""].filter(Boolean);
  let authed = false;
  for (const k of new Set(keys)) if (await checkAdminKey(env, k)) { authed = true; break; }
  if (!authed)
    return reply(rpcErr(null, -32001, "Unauthorized: missing or wrong admin key. Use https://<host>/mcp/<key>, ?key=<key> or Authorization: Bearer <key>."), 401);

  let body;
  try { body = await request.json(); } catch { return reply(rpcErr(null, -32700, "Parse error")); }
  const origin = url.origin;
  if (Array.isArray(body)) {
    if (!body.length) return reply(rpcErr(null, -32600, "Invalid Request: empty batch"));
    const out = (await Promise.all(body.map(m => handleOne(m, env, origin)))).filter(Boolean);
    return out.length ? reply(out) : reply(null, 202);
  }
  const out = await handleOne(body, env, origin);
  return out ? reply(out) : reply(null, 202);
}
