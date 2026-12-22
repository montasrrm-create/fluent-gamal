// MCP server (Streamable HTTP, stateless): JSON-RPC 2.0 over POST, answers with application/json.
// Lets any AI chat (Claude.ai custom connector, ChatGPT, Claude Code, ...) write and upload lessons / grammar units.
// Auth = an admin key (admin_keys table stores only its SHA-256), given as
//   Authorization: Bearer <key>   or   /mcp/<key>   or   /mcp?key=<key>   (many chat UIs only accept a URL)
import { contentDb, subsDb, trackDb } from "./db.js";
import { checkAdminKey } from "./content-api.js";
import { normalizeContent } from "./bidi-text.js";
import { validateLesson, validateGrammar, metaOf, sizeError, authoringGuide, grammarIdRe, trackIdRe } from "./content.js";
import { TRACK_IDS, TRACKS_INFO, BUILTIN_LESSONS, BUILTIN_GRAMMAR } from "./builtin-ids.js";
import { RULES_TEXT, INSTRUCTIONS, similarity } from "./rules.js";
import { prepareArgs, explain, crashed, unknownTool, LESSON_SCHEMA, UNIT_SCHEMA, TRACK_ICONS } from "./friendly.js";
import { errorReport, errorEvents, KEEP_DAYS } from "./errlog.js";

export const PROTOCOL_VERSIONS = ["2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_INFO = { name: "fluentvibes-content", title: "FluentVibes content", version: "1.1.0" };
const RULES_RESOURCE = { uri: "fluentvibes://content-rules", name: "FluentVibes content management rules", mimeType: "text/plain",
  description: "The content rules every AI must follow here: publish by default, one track per subject, warn about overlap, never move content silently, verify before claiming success." };
const RULES_PROMPT = { name: "content_management_rules", title: "FluentVibes content management rules",
  description: "The rules every AI must follow when creating or managing FluentVibes content. Read before any content work." };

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
  publish: { type: "boolean", description: "Omit it: new items are PUBLISHED (visible to learners) by default, existing items keep their status. Send false ONLY when the owner explicitly asked for a draft. true = publish (also publishes an existing draft)." },
  tier: { type: "string", enum: ["free", "pro"], description: "Plan. Omit = new items are 'pro', existing items keep their tier." },
  sort: { type: "integer", description: "Order inside its track (after the built-in items). Omit = append at the end / keep." },
};
const RO = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
export const TOOLS = [
  { name: "get_authoring_guide", title: "Authoring guide (call first)",
    description: "CALL THIS FIRST. Returns the full schema and rules for lessons and grammar units (tests/exams are grammar units with mixed items), the house style (Egyptian Arabic explanations, original stories, A2-B1, no emoji, allowed HTML) and one complete real example of each.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: RO },
  { name: "list_tracks", title: "List tracks",
    description: "All tracks (themes): the built-in ones and the ones created with create_track, each with its built-in lessons/grammar units and the uploaded ones (titles + status), so you do not repeat a topic. Call before creating anything.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: RO },
  { name: "list_content", title: "List uploaded content",
    description: "Uploaded (AI-authored) lessons and grammar units with status (draft/published), tier (free/pro) and order. Filters are optional.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      kind: { type: "string", enum: ["lesson", "grammar"] }, track: STR("Track id, e.g. hp"), status: { type: "string", enum: ["draft", "published"] } } },
    annotations: RO },
  { name: "normalize_content", title: "Clean the Arabic/English text of stored content",
    description: "Re-applies the server's text rules (invisible direction marks, <bdi>/dir/style, Arabic-Indic digits, Latin ? , ; after Arabic words, spacing) to content that is already stored. Dry run by default (shows what would change); apply:true stores it. Status, track, tier and order are never changed. Optional filters: id, kind, track, status.",
    inputSchema: { type: "object", additionalProperties: false, properties: { id: ID, kind: { type: "string", enum: ["lesson", "grammar"] }, track: { type: "string" }, status: { type: "string", enum: ["draft", "published"] }, apply: { type: "boolean", description: "true = store the corrections; default false = report only" } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true } },
  { name: "get_content", title: "Get one uploaded item",
    description: "Full stored object of an uploaded lesson or grammar unit (drafts included), e.g. to edit it and upload again.",
    inputSchema: { type: "object", properties: { id: ID }, required: ["id"], additionalProperties: false }, annotations: RO },
  { name: "upsert_lesson", title: "Create or replace a lesson",
    description: "Validate and save a lesson object (shape in get_authoring_guide; id like hp-p01). Invalid objects are rejected with a list of exact problems — fix them all and call again with the full object. Returns a preview URL.",
    inputSchema: { type: "object", additionalProperties: false, required: ["lesson"], properties: {
      lesson: LESSON_SCHEMA,
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: "upsert_grammar_unit", title: "Create or replace a grammar unit / test",
    description: "Validate and save a grammar unit (also used for tests/exams: mix items from several rules). Shape in get_authoring_guide; id like g-p-mixed-cond. Invalid objects are rejected with exact problems. Returns a preview URL.",
    inputSchema: { type: "object", additionalProperties: false, required: ["unit"], properties: {
      unit: UNIT_SCHEMA,
      ...UPSERT_OPTS } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: "create_track", title: "Create a new track (section)",
    description: "Create a NEW track for a new independent learning subject (e.g. Call Center English, Business English, Interview Preparation). Every new subject gets its own track: never put it inside an existing one unless the owner explicitly asked. Create the track first, then upload its lessons/grammar units with ids '<track id>-p...' (lessons) or t:'<track id>' (grammar). Returns similarity warnings about existing tracks (they never block).",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "name"], properties: {
      id: STR("Short unique id: lowercase letters/digits, 2-12 chars, no dash, e.g. cc. It becomes the prefix of lesson ids (cc-p01)."),
      name: STR("Track name shown to learners, e.g. Call Center English."),
      desc: STR("One-line description shown under the name (Egyptian Arabic is fine)."),
      icon: STR(`Optional icon, one of: ${TRACK_ICONS.join(", ")}.`),
      color: STR("Optional #RRGGBB accent color. Omit = the server picks one."),
      order: { type: "integer", description: "Position among the extra tracks (after the built-in ones). Omit = last." },
      metadata: { type: "object", description: "Optional extra data (JSON object, small)." } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false } },
  { name: "get_track", title: "Get one track with its content",
    description: "One track (built-in or created) with its description and ALL its content: built-in lessons/grammar units and uploaded ones with status, tier and order, plus counts.",
    inputSchema: { type: "object", properties: { id: STR("Track id, e.g. cm or cc.") }, required: ["id"], additionalProperties: false }, annotations: RO },
  { name: "update_track", title: "Edit a created track",
    description: "Change the name, description, icon, color, order or metadata of a track made with create_track (built-in tracks cannot be edited here). Only the fields you send change. The id never changes.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: {
      id: STR("Track id."), name: STR("New name."), desc: STR("New description."), icon: STR("New icon name."), color: STR("New #RRGGBB color."),
      order: { type: "integer" }, metadata: { type: "object" } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
  { name: "move_content", title: "Move a lesson / grammar unit to another track",
    description: "Explicit move of an existing uploaded item to another track; never happens by itself and only when the owner asked. Keeps the content, status, tier and order. A grammar unit keeps its id. A LESSON's id starts with its track, so it gets a new id (cm-p07 becomes cc-p07) and the old id disappears: if the lesson is published, learners' progress on it is lost, so you must pass acknowledge_id_change:true. Returns old and new id, track and status read back from the database.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "to_track"], properties: {
      id: ID, to_track: STR("Destination track id (must exist: built-in or created with create_track)."),
      acknowledge_id_change: { type: "boolean", description: "Needed only for a PUBLISHED lesson, which changes id and loses learners' progress." } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false } },
  { name: "check_content_similarity", title: "Check overlap with existing tracks/content",
    description: "Before creating a track or content for a new subject: compares the subject with all tracks and all content (built-in too) and returns similar tracks and items with a score and the reason, plus suggestions. It is a WARNING tool: tell the owner about the overlap, then still do what the owner asked (similarity is never a reason to merge, replace or skip). Keyword/concept based, not semantic.",
    inputSchema: { type: "object", additionalProperties: false, required: ["topic"], properties: {
      topic: STR("The new subject / track name / lesson title, e.g. 'Call Center English B1'."),
      exclude_track: STR("Track id to ignore (e.g. the track you just created).") } },
    annotations: RO },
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

// ---------- tracks: built-in (data/tracks.js) + created with create_track (table tracks) ----------
const COLORS = ["#7BD389", "#F28F6B", "#6BB8F2", "#E8B04B", "#B48CF2", "#F26B8A", "#5FD3C8"];
const HEX = /^#[0-9a-fA-F]{6}$/, ICON_RE = /^[a-z0-9-]{2,40}$/;
async function trackList(env) {
  const extra = await trackDb(env).list();
  return { extra, ids: [...TRACK_IDS, ...extra.map(t => t.id)] };
}
const trackName = (extra, id) => (TRACKS_INFO.find(t => t.id === id) || extra.find(t => t.id === id) || {}).name || null;
const builtinTitles = id => [...BUILTIN_LESSONS.filter(l => l.id.startsWith(id + "-")).map(l => l.ar),
  ...BUILTIN_GRAMMAR.filter(g => g.t === id).map(g => g.ar)];
/** everything similarity() compares a new subject with: all tracks (built-in + created) and all lessons/units (built-in + uploaded) */
async function similarityData(env, extra, excludeTrack, excludeId, keepOwnItems = false) {
  const uploaded = await contentDb(env).list({});
  const tracks = [...TRACKS_INFO.map(t => ({ id: t.id, name: t.name, desc: t.desc, builtin: true, titles: builtinTitles(t.id) })),
    ...extra.map(t => ({ id: t.id, name: t.name, desc: t.desc, titles: uploaded.filter(u => u.track === t.id).map(u => u.title) }))]
    .filter(t => t.id !== excludeTrack);
  const items = [...BUILTIN_LESSONS.map(l => ({ id: l.id, track: l.id.split("-")[0], title: l.ar, status: "built-in" })),
    ...BUILTIN_GRAMMAR.map(g => ({ id: g.id, track: g.t, title: g.ar, status: "built-in" })),
    ...uploaded.map(u => ({ id: u.id, track: u.track, title: u.title, status: u.status }))].filter(i => i.id !== excludeId && (keepOwnItems || i.track !== excludeTrack));
  return { tracks, items };
}
const simWarning = r => r.similar ? { note: "Similar existing topics found. Tell the owner, then keep going as asked: this is NOT a reason to merge, replace or skip.", ...r } : null;

/** problems with the definition of a new track (create_track, or new_track inside an upload) */
function newTrackErrors(a, extra, ids) {
  const E = [];
  if (typeof a.id !== "string" || !trackIdRe.test(a.id) || a.id === "g") E.push("id: lowercase letters/digits only, 2-12 chars, starting with a letter, no dash (e.g. cc); 'g' is reserved");
  else if (ids.includes(a.id)) E.push(`id: track "${a.id}" already exists (${trackName(extra, a.id)}). Pick another id: this tool never overwrites a track.`);
  if (typeof a.name !== "string" || a.name.trim().length < 2 || a.name.length > 80 || /[<>]/.test(a.name)) E.push("name: 2-80 characters, plain text");
  if (a.desc !== undefined && (typeof a.desc !== "string" || a.desc.length > 300 || /[<>]/.test(a.desc))) E.push("desc: plain text up to 300 characters");
  if (a.icon !== undefined && !(typeof a.icon === "string" && ICON_RE.test(a.icon))) E.push("icon: an icon name like puzzle (lowercase letters, digits, dashes)");
  if (a.color !== undefined && !(typeof a.color === "string" && HEX.test(a.color))) E.push("color: #RRGGBB");
  if (a.order !== undefined && !(Number.isInteger(a.order) && Math.abs(a.order) < 1e6)) E.push("order: an integer");
  if (a.metadata !== undefined && (!a.metadata || typeof a.metadata !== "object" || Array.isArray(a.metadata) || JSON.stringify(a.metadata).length > 2000)) E.push("metadata: a JSON object up to 2000 characters");
  return E;
}
async function insertTrack(env, a, extra) {
  const T = trackDb(env);
  await T.insert({ id: a.id, name: a.name.trim(), desc: (a.desc || "").trim(), icon: a.icon, color: a.color || COLORS[extra.length % COLORS.length],
    sort: a.order ?? await T.nextSort(), metadata: a.metadata });
  return T.get(a.id);
}

async function upsert(env, origin, kind, obj, args) {
  const C = contentDb(env);
  if (typeof obj === "string") { try { obj = JSON.parse(obj); } catch { return text({ ok: false, errors: [`${kind}: must be a JSON object, not a string`] }, true); } }
  // Mixed Arabic/English hygiene is done by the SERVER, whatever model wrote the text: invisible marks, <bdi>/dir/style, Arabic-Indic digits,
  // Latin ? , ; after Arabic words and spacing are corrected here, before validation and storage, and the answer says what was changed.
  const nz = obj && typeof obj === "object" ? normalizeContent(obj) : { data: obj, fixes: [], summary: null };
  obj = nz.data;
  const { extra, ids } = await trackList(env);
  // new_track inside the lesson/unit creates its track in the same call. Why: AI apps (ChatGPT, claude.ai) keep the tool list they saw when the
  // connector was added, so they may not have create_track at all; the lesson object is free-form, so this works with any old tool list.
  let nt = null; const ntErr = [];
  if (obj && typeof obj === "object" && !Array.isArray(obj) && obj.new_track !== undefined) {
    const { new_track, ...rest } = obj; obj = rest;
    if (!new_track || typeof new_track !== "object" || Array.isArray(new_track)) ntErr.push('must be an object {id, name, desc?, icon?, color?}');
    else {
      const old = extra.find(t => t.id === new_track.id);
      const used = kind === "lesson" ? String(obj.id || "").split("-")[0] : obj.t;
      if (used !== new_track.id) ntErr.push(`id: "${new_track.id}" does not match this ${kind} (${kind === "lesson" ? `its id must start with "${new_track.id}-p"` : `its t must be "${new_track.id}"`})`);
      // the same definition sent again (next lesson of the track, or a retry) is fine
      if (!(old && typeof new_track.name === "string" && old.name === new_track.name.trim())) { ntErr.push(...newTrackErrors(new_track, extra, ids)); nt = new_track; }
    }
    if (!ntErr.length && nt) ids.push(nt.id);
  }
  const v = kind === "lesson" ? validateLesson(obj, ids) : validateGrammar(obj, ids);
  v.errors.push(...ntErr.map(e => `new_track.${e}`));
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
  if (existing && existing.track !== meta.track)
    return text({ ok: false, errors: [`track: "${obj.id}" is stored in track "${existing.track}"; an upload never changes the track of existing content. Use move_content if the owner asked for it.`] }, true);
  if (nt) {                                                      // everything else is valid: only now create the track
    const made = await insertTrack(env, nt, extra);
    if (!made) return text({ ok: false, verified: false, errors: ["verification failed: the new track was not stored; nothing was uploaded"] }, true);
    extra.push(made);
  }
  const row = {
    id: obj.id, ...meta,
    tier: args.tier ?? existing?.tier ?? "pro",
    // published by default; a draft only when the owner explicitly asked (publish:false); existing items keep their status
    status: args.publish === false ? "draft" : args.publish === true ? "published" : existing?.status ?? "published",
    sort: args.sort ?? existing?.sort ?? await C.nextSort(kind, meta.track),
    data: JSON.stringify(obj),
  };
  await C.upsert(row);
  // read it back: report what the database really holds, never what we meant to write
  const back = await C.get(row.id);
  if (!back || back.status !== row.status || back.track !== row.track || back.tier !== row.tier)
    return text({ ok: false, verified: false, errors: [`verification failed: the stored item does not match (stored: ${back ? `${back.track}/${back.status}/${back.tier}` : "nothing"}). Do not tell the owner it was published.`] }, true);
  let warnings = null;
  if (!existing) warnings = simWarning(similarity({ topic: meta.title, ...await similarityData(env, extra, meta.track, row.id, true) }));
  const published = back.status === "published";
  return text({ ok: true, verified: true, id: back.id, kind, created: !existing, status: back.status, published, tier: back.tier, sort: back.sort,
    track: back.track, track_name: trackName(extra, back.track), ...(nt ? { track_created: true } : {}),
    next: `Done: saved and verified, no other call is needed. Tell the owner it is ${published ? "published" : "a draft"} in the track "${trackName(extra, back.track)}"${published ? " and give them public_url" : ""}.`,
    preview_url: previewUrl(origin, kind, back.id),
    ...(published ? { public_url: kind === "lesson" ? `${origin}/lesson.html?id=${back.id}` : `${origin}/grammar.html?u=${back.id}`, topics_url: `${origin}/topics.html` } : { note: PREVIEW_NOTE }),
    ...(warnings ? { similar_content: warnings } : {}),
    ...(nz.summary ? { text_normalized: { ...nz.summary, note: "The server corrected these mechanical Arabic/English text issues before storing. Write them right next time: Arabic punctuation (، ؛ ؟) in Arabic sentences, Western digits, no <bdi>/dir/style/invisible marks (rule 13 in fluentvibes://content-rules)." } } : {}) });
}

/** every tool call goes through here: obvious slips are accepted, refusals are explained (functions/_lib/friendly.js) */
async function callTool(env, origin, name, input) {
  const tool = TOOLS.find(t => t.name === name);
  if (!tool) return text(unknownTool(name, TOOLS), true);
  const p = prepareArgs(tool, input);
  let r;
  try { r = p.fail ? text(p.fail, true) : await runTool(env, origin, name, p.args); }
  catch (e) { console.error("mcp tool", name, e); return text(crashed(tool, e), true); }
  if (!r.isError && !p.notes.length) return r;
  let out;
  try { out = JSON.parse(r.content[0].text); } catch { return r; }
  if (!out || typeof out !== "object" || Array.isArray(out)) return r;
  if (r.isError && out.verified !== false) {
    const ctx = { trackIds: [], ids: [] };
    try { ctx.trackIds = (await trackList(env)).ids; ctx.ids = (await contentDb(env).list({})).map(x => x.id); } catch { /* the explanation works without them */ }
    out = explain(tool, p.args, out, ctx);
  }
  if (p.notes.length) out.auto_fixed = p.notes;
  return text(out, !!r.isError);
}

async function runTool(env, origin, name, a) {
  const C = contentDb(env);
  a = a || {};
  switch (name) {
    case "get_authoring_guide": return text(authoringGuide(origin, (await trackDb(env).list()).map(t => ({ id: t.id, name: t.name, desc: t.desc }))));
    case "list_tracks": {
      const extra = await trackDb(env).list(), up = await C.list({});
      const mine = id => up.filter(u => u.track === id).map(u => ({ id: u.id, kind: u.kind, title: u.title, level: u.level, status: u.status, tier: u.tier, sort: u.sort }));
      return text([...TRACKS_INFO.map(t => ({ ...t, builtin: true,
        builtin_lessons: BUILTIN_LESSONS.filter(l => l.id.startsWith(t.id + "-")),
        builtin_grammar_units: BUILTIN_GRAMMAR.filter(g => g.t === t.id), uploaded: mine(t.id) })),
        ...extra.map(t => ({ id: t.id, name: t.name, desc: t.desc, icon: t.icon, color: t.color, sort: t.sort, builtin: false, uploaded: mine(t.id) }))]);
    }
    case "create_track": {
      const { extra, ids } = await trackList(env), E = newTrackErrors(a, extra, ids);
      if (E.length) return text({ ok: false, errors: E }, true);
      const sim = simWarning(similarity({ topic: `${a.name} ${a.desc || ""}`, ...await similarityData(env, extra, null, null) }));
      const back = await insertTrack(env, a, extra);
      if (!back) return text({ ok: false, verified: false, errors: ["verification failed: the track was not stored"] }, true);
      return text({ ok: true, verified: true, created: true, track: back,
        next: `Upload its lessons with ids "${back.id}-p01", "${back.id}-p02"... (grammar units with t:"${back.id}"). Learners see the track once it has a published item.`,
        ...(sim ? { similar_content: sim } : {}) });
    }
    case "get_track": {
      const { extra } = await trackList(env);
      const b = TRACKS_INFO.find(t => t.id === a.id), x = extra.find(t => t.id === a.id);
      if (!b && !x) return text({ ok: false, error: `no track "${a.id}"`, tracks: [...TRACKS_INFO, ...extra].map(t => t.id) }, true);
      const uploaded = await C.list({ track: a.id });
      return text({ ok: true, track: b ? { ...b, builtin: true } : { ...x, builtin: false },
        builtin_lessons: b ? BUILTIN_LESSONS.filter(l => l.id.startsWith(b.id + "-")) : [], builtin_grammar_units: b ? BUILTIN_GRAMMAR.filter(g => g.t === b.id) : [],
        uploaded, counts: { uploaded: uploaded.length, published: uploaded.filter(u => u.status === "published").length, draft: uploaded.filter(u => u.status === "draft").length } });
    }
    case "update_track": {
      const T = trackDb(env), cur = typeof a.id === "string" ? await T.get(a.id) : null;
      if (!cur) return text({ ok: false, error: TRACK_IDS.includes(a.id) ? `"${a.id}" is a built-in track: it cannot be edited here` : `no created track "${a.id}"` }, true);
      const E = [];
      if (a.name !== undefined && (typeof a.name !== "string" || a.name.trim().length < 2 || a.name.length > 80 || /[<>]/.test(a.name))) E.push("name: 2-80 characters, plain text");
      if (a.desc !== undefined && (typeof a.desc !== "string" || a.desc.length > 300 || /[<>]/.test(a.desc))) E.push("desc: plain text up to 300 characters");
      if (a.icon !== undefined && !(typeof a.icon === "string" && ICON_RE.test(a.icon))) E.push("icon: an icon name like puzzle");
      if (a.color !== undefined && !(typeof a.color === "string" && HEX.test(a.color))) E.push("color: #RRGGBB");
      if (a.order !== undefined && !(Number.isInteger(a.order) && Math.abs(a.order) < 1e6)) E.push("order: an integer");
      if (a.metadata !== undefined && (!a.metadata || typeof a.metadata !== "object" || Array.isArray(a.metadata) || JSON.stringify(a.metadata).length > 2000)) E.push("metadata: a JSON object up to 2000 characters");
      if (E.length) return text({ ok: false, errors: E }, true);
      await T.update({ id: cur.id, name: a.name?.trim() ?? cur.name, desc: a.desc?.trim() ?? cur.desc, icon: a.icon ?? cur.icon, color: a.color ?? cur.color,
        sort: a.order ?? cur.sort, metadata: a.metadata ?? cur.metadata });
      return text({ ok: true, verified: true, track: await T.get(cur.id) });
    }
    case "move_content": {
      const r = typeof a.id === "string" && await C.get(a.id);
      if (!r) return text({ ok: false, error: `no uploaded item "${a.id}"` }, true);
      const { extra, ids } = await trackList(env);
      if (typeof a.to_track !== "string" || !ids.includes(a.to_track))
        return text({ ok: false, error: `to_track must be an existing track (${ids.join(", ")}). A new subject: create_track first.` }, true);
      if (r.track === a.to_track) return text({ ok: true, moved: false, note: `"${r.id}" is already in track "${r.track}"`, id: r.id, track: r.track, status: r.status });
      if (r.kind === "lesson" && r.status === "published" && a.acknowledge_id_change !== true)
        return text({ ok: false, error: `"${r.id}" is a PUBLISHED lesson: moving it changes its id (${r.id} -> ${a.to_track}${r.id.slice(r.id.indexOf("-"))}), so learners lose their progress on it. If the owner accepts that, call again with acknowledge_id_change:true.` }, true);
      const data = JSON.parse(r.data);
      const newId = r.kind === "lesson" ? a.to_track + r.id.slice(r.id.indexOf("-")) : r.id;
      const obj = r.kind === "lesson" ? { ...data, id: newId } : { ...data, t: a.to_track };
      const v = r.kind === "lesson" ? validateLesson(obj, ids, { why: false }) : validateGrammar(obj, ids, { why: false });   // older items may have no explanations
      if (!v.ok) return text({ ok: false, errors: v.errors }, true);
      if (newId !== r.id && await C.get(newId)) return text({ ok: false, error: `cannot move: "${newId}" already exists` }, true);
      await C.move(r.id, { id: newId, ...metaOf(r.kind, obj), tier: r.tier, status: r.status, sort: r.sort, data: JSON.stringify(obj) });
      const back = await C.get(newId), gone = newId === r.id || !(await C.get(r.id));
      if (!back || back.track !== a.to_track || back.status !== r.status || back.tier !== r.tier || !gone)
        return text({ ok: false, verified: false, errors: ["verification failed after the move: check list_content before telling the owner anything"] }, true);
      return text({ ok: true, verified: true, moved: true, old_id: r.id, id: back.id, kind: r.kind, from_track: r.track, track: back.track,
        track_name: trackName(extra, back.track), status: back.status, tier: back.tier, sort: back.sort, preview_url: previewUrl(origin, r.kind, back.id) });
    }
    case "check_content_similarity": {
      if (typeof a.topic !== "string" || a.topic.trim().length < 2) return text({ ok: false, errors: ["topic: the new subject / title (at least 2 characters)"] }, true);
      const { extra } = await trackList(env);
      return text({ ok: true, topic: a.topic, ...similarity({ topic: a.topic, ...await similarityData(env, extra, typeof a.exclude_track === "string" ? a.exclude_track : null, null) }) });
    }
    case "list_content": {
      const { ids } = await trackList(env);
      if (a.track !== undefined && !ids.includes(a.track)) return text({ ok: false, error: `no track "${a.track}"`, tracks: ids }, true);
      const items = await C.list({ kind: a.kind ?? null, track: a.track ?? null, status: a.status ?? null });
      return text({ count: items.length, items });
    }
    case "normalize_content": {
      // backfill: re-applies the text rules to what is already stored. Dry run unless apply:true. Never touches status/track/tier/sort.
      const items = (await C.list({ kind: a.kind ?? null, track: a.track ?? null, status: a.status ?? null })).filter(i => !a.id || i.id === a.id);
      const report = [];
      for (const it of items) {
        const row = await C.get(it.id), r = normalizeContent(JSON.parse(row.data));
        if (!r.fixes.length) continue;
        const entry = { id: it.id, kind: it.kind, fixes: r.fixes.length, by_rule: r.summary.by_rule, examples: r.summary.examples.slice(0, 3) };
        if (a.apply === true) {
          const meta = metaOf(it.kind, r.data), data = JSON.stringify(r.data);
          await C.upsert({ ...row, ...meta, tier: row.tier, status: row.status, sort: row.sort, data });
          const back = await C.get(it.id);
          entry.applied = !!back && back.status === row.status && back.track === row.track && back.tier === row.tier && back.data === data;
        }
        report.push(entry);
      }
      return text({ ok: true, applied: a.apply === true, checked: items.length, changed: report.length, items: report,
        ...(a.apply === true ? {} : { note: "Dry run: nothing was stored. Send apply:true to store the corrections (status, track, tier and order are never changed)." }) });
    }
    case "get_content": {
      const r = typeof a.id === "string" && await C.get(a.id);
      if (!r) return text({ ok: false, error: `no uploaded item "${a.id}"` }, true);
      return text({ ...r, data: normalizeContent(JSON.parse(r.data)).data, preview_url: previewUrl(origin, r.kind, r.id) });
    }
    case "upsert_lesson": return upsert(env, origin, "lesson", a.lesson, a);
    case "upsert_grammar_unit": return upsert(env, origin, "grammar", a.unit, a);
    case "set_status": {
      if (!["draft", "published"].includes(a.status)) return text({ ok: false, error: `status must be "draft" or "published"` }, true);
      const n = typeof a.id === "string" ? await C.setStatus(a.id, a.status) : 0;
      const r = n ? await C.get(a.id) : null;
      return r ? text({ ok: true, verified: r.status === a.status, id: a.id, status: r.status, track: r.track }) : text({ ok: false, error: `no uploaded item "${a.id}"` }, true);
    }
    case "set_tier": {
      if (!["free", "pro"].includes(a.tier)) return text({ ok: false, error: `tier must be "free" or "pro"` }, true);
      const n = typeof a.id === "string" ? await C.setTier(a.id, a.tier) : 0;
      const r = n ? await C.get(a.id) : null;
      return r ? text({ ok: true, verified: r.tier === a.tier, id: a.id, tier: r.tier, status: r.status, track: r.track }) : text({ ok: false, error: `no uploaded item "${a.id}"` }, true);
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
          capabilities: { tools: { listChanged: false }, resources: { listChanged: false }, prompts: { listChanged: false } }, serverInfo: SERVER_INFO, instructions: INSTRUCTIONS } };
      }
      case "ping": return { jsonrpc: "2.0", id, result: {} };
      case "tools/list": return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
      case "resources/list": return { jsonrpc: "2.0", id, result: { resources: [RULES_RESOURCE] } };
      case "resources/read":
        return params && params.uri === RULES_RESOURCE.uri
          ? { jsonrpc: "2.0", id, result: { contents: [{ uri: RULES_RESOURCE.uri, mimeType: RULES_RESOURCE.mimeType, text: RULES_TEXT }] } }
          : rpcErr(id, -32002, `Resource not found: ${params && params.uri}`);
      case "resources/templates/list": return { jsonrpc: "2.0", id, result: { resourceTemplates: [] } };
      case "prompts/list": return { jsonrpc: "2.0", id, result: { prompts: [RULES_PROMPT] } };
      case "prompts/get":
        return params && params.name === RULES_PROMPT.name
          ? { jsonrpc: "2.0", id, result: { description: RULES_PROMPT.description, messages: [{ role: "user", content: { type: "text", text: RULES_TEXT } }] } }
          : rpcErr(id, -32602, `Unknown prompt: ${params && params.name}`);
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
