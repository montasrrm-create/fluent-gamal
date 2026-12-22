// Makes the MCP server easy for ANY AI model, weak ones included. One layer in front of all tools (mcp.js callTool):
//   1. prepareArgs: accepts obvious slips (fields sent without the wrapper, "level" for "lvl", {en, ar} instead of ["en", "ar"], "publish" for "published")
//      and reports them in auto_fixed. Only when the meaning is certain: anything ambiguous stays an error, content is never guessed.
//   2. explain: every refusal says what was (not) saved, the correct shape of each wrong field, and the next step.
import { BUILTIN_LESSON_IDS, BUILTIN_GRAMMAR_IDS } from "./builtin-ids.js";

/** names in js/icons.js that a track can use (scripts/test-mcp.mjs checks the two lists stay equal) */
export const ICON_NAMES = "bookmark eye chevrons-left arrow-left arrow-left-right bell bell-off book-open bot brain briefcase-business check chevron-down chevron-left chevron-right circle-check circle-help circle-x clipboard-check cloud copy dumbbell ear flag flame gauge graduation-cap hand house info keyboard languages layers lightbulb list-ordered lock log-out map medal messages-square mic mic-vocal party-popper pause pencil-line play puzzle repeat-2 rotate-ccw scale search shuffle smartphone snail sparkles square star target thumbs-up timer triangle-alert trophy user volume-2 wand-sparkles x zap".split(" ");
export const TRACK_ICONS = "book-open bot brain briefcase-business dumbbell ear flag flame graduation-cap house keyboard languages layers lightbulb map medal messages-square mic puzzle scale search smartphone sparkles star target trophy user volume-2 zap".split(" ");

const TRACK_SHAPE = { id: "pv", name: "Phrasal Verbs", desc: "وصف قصير بالعامية", icon: "puzzle" };
/** correct shape of every field, shown next to an error about it */
export const SHAPES = {
  lesson: {
    id: "\"<track id>-p01\", e.g. \"cm-p12\". The part before the dash must be an existing track, or the id in new_track",
    ar: "\"عنوان الدرس بالعربي\" (this is the lesson title; there is no \"title\" field)",
    lvl: "\"A1\" | \"A2\" | \"B1\" | \"B2\"", min: "10 (a number, not a string)", intro: "\"سطر عربي قصير\"",
    words: [["give up", "يستسلم", "Don't give up."], ["turn on", "يشغّل"]],
    story: { title: "English title", text: "He wanted to [give up]. Then he [turned on|turn on] the light.\n\nSecond paragraph..." },
    gloss: [["interview", "مقابلة شغل"]], note: { title: "عنوان عربي", html: "<p>شرح بالعربي</p>", ex: ["English example."] },
    gaps: [["She never ___.", "gives up", "كلمة She مفرد، فالفعل بياخد s: gives up. أما give up فمع I و they."]], quiz: [["Question?", ["option 0", "option 1", "option 2"], 1, "سبب إن الاختيار ده صح من القصة، وليه الاختيار اللي شبهه غلط."]],
    order: [{ en: "I will never give up", ar: "عمري ما هستسلم", why: "كلمة never بتيجي بين will والفعل." }], shadow: ["Don't give up."], mission: ["Open English task.", "تلميح بالعربي"],
    skill: { name: "اسم المهارة", title: "عنوان عربي", html: "<p>شرح بالعربي</p>", terms: [["term", "معناه"], ["other term", "معناه"]] },
    translate: [{ ar: "جملة بالعامية", en: "Its English translation.", why: "سبب اختيار الزمن أو ترتيب الكلمات هنا." }], drill: "\"g-phr\" or an uploaded \"g-p-...\" unit", new_track: TRACK_SHAPE,
  },
  grammar: {
    id: "\"g-p-<slug>\", e.g. \"g-p-mixed-cond\"", t: "\"<track id>\", an existing track, or the id in new_track", lvl: "\"A1\" | \"A2\" | \"B1\" | \"B2\"",
    en: "\"English name of the rule\"", ar: "\"عنوان عربي\"", hook: "\"ليه القاعدة دي مهمة\"", rule: "\"<div class=\\\"formula\\\">have + pp</div><p><b>إمتى نستخدمه:</b></p><ul><li>نقطة</li><li>نقطة</li></ul><p>⚠️ غلطة شائعة</p>\"",
    ex: ["English example."], items: [["She {has lived} here since 2019.", ["lives", "is living", "have lived"], "هي عايشة هنا من 2019.", "كلمة since معناها إن الحاجة بدأت ولسه مستمرة، فبنقول has lived. أما lives فمابتجيش مع since."]], new_track: TRACK_SHAPE,
  },
};
const REQUIRED = { lesson: ["id", "ar", "lvl", "min", "words", "story", "gaps", "quiz"], grammar: ["id", "t", "lvl", "en", "ar", "hook", "rule", "items"] };
const MINIMUM = { lesson: "words 4-14, gaps 3-10 (at least 2 different answers), quiz 2-8", grammar: "items 6-60 (aim for 12-20), 3-5 wrong options each" };

// ---------- schemas: what an app shows its model before the first call ----------
const list = d => ({ type: "array", description: d, items: {} }), str = d => ({ type: "string", description: d }), shape = o => "e.g. " + JSON.stringify(o);
const newTrackSchema = { type: "object", description: `Only for a NEW subject: creates its track in this same call (no create_track needed). ${shape(TRACK_SHAPE)}. icon: one of ${TRACK_ICONS.join(", ")}.` };
const L = SHAPES.lesson, G = SHAPES.grammar;
export const LESSON_SCHEMA = { type: "object", required: REQUIRED.lesson, properties: {
  id: str(L.id), ar: str("Lesson title in Arabic."), lvl: { type: "string", enum: ["A1", "A2", "B1", "B2"] }, min: { type: "integer", description: "Minutes, 3-30." },
  intro: str("One Arabic line above the story (optional)."), words: list(`4-14 words: ["english", "arabic", "example (optional)"], ${shape(L.words)}`),
  story: { type: "object", description: `English story, 300-4000 characters, lesson words linked in [brackets]: ${shape(L.story)}` },
  gloss: list(`Other hard words of the story, optional: ${shape(L.gloss)}`), note: { type: "object", description: `Arabic grammar explanation, optional: ${shape(L.note)}` },
  gaps: list(`3-10, ["sentence with ___", "answer", "why it is right, in Arabic (required)"]: ${shape(L.gaps)}`), quiz: list(`2-8, ["question", [options], index of the right option counting from 0, "why it is right, in Arabic (required)"]: ${shape(L.quiz)}`),
  order: list(`Optional, "why" required in each: ${shape(L.order)}`), translate: list(`Optional, "why" required in each: ${shape(L.translate)}`), shadow: list(`Optional: ${shape(L.shadow)}`), mission: list(`Optional: ${shape(L.mission)}`),
  skill: { type: "object", description: `Optional: ${shape(L.skill)}` }, clips: list("Optional YouTube moments, see get_authoring_guide."), drill: str("Optional grammar unit id: " + L.drill), new_track: newTrackSchema } };
export const UNIT_SCHEMA = { type: "object", required: REQUIRED.grammar, properties: {
  id: str(G.id), t: str(G.t), lvl: { type: "string", enum: ["A1", "A2", "B1", "B2"] }, en: str("English name of the rule."), ar: str("Arabic title."),
  hook: str("1-2 Arabic sentences: why it matters."), rule: str("The full explanation in Arabic, simple HTML, laid out: one idea per <p>, points in <ul><li>, formula in <div class=\"formula\">. Detailed is fine, filler is not."), ex: list(`Optional: ${shape(G.ex)}`),
  items: list(`6-60, ["sentence with {answer}", [3-5 wrong options], "Arabic meaning", "why it is right, in Arabic (required)"]: ${shape(G.items)}`), new_track: newTrackSchema } };

// ---------- 1. obvious slips ----------
const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const STATUS = { publish: "published", live: "published", public: "published", unpublish: "draft", unpublished: "draft", hidden: "draft", hide: "draft", private: "draft" };
const BOOL = { true: true, false: false };
const RENAME = {
  lesson: { level: "lvl", cefr: "lvl", minutes: "min", vocabulary: "words", vocab: "words", glossary: "gloss" },
  grammar: { level: "lvl", cefr: "lvl", track: "t", examples: "ex", questions: "items" },
};
const pick = (o, keys) => { for (const k of keys) if (o[k] !== undefined) return o[k]; };
const only = (o, keys) => Object.keys(o).every(k => keys.includes(k));      // never drop a field we do not understand
const EN = ["en", "english", "word"], AR = ["ar", "arabic", "meaning"], EX = ["ex", "example", "sentence"], WHY = ["why", "explanation", "reason", "tip"];
const ROWS = {
  words: r => only(r, [...EN, ...AR, ...EX]) && [pick(r, EN), pick(r, AR), pick(r, EX)],
  gloss: r => only(r, [...EN, ...AR]) && [pick(r, EN), pick(r, AR)],
  gaps: r => only(r, ["sentence", "text", "question", "answer", ...WHY]) && [pick(r, ["sentence", "text", "question"]), r.answer, pick(r, WHY)],
  quiz: r => {
    const idx = ["correctIndex", "correct_index", "answerIndex", "answer_index"], ans = ["answer", "correct"], why = WHY;
    if (!only(r, ["question", "q", "options", "choices", ...idx, ...ans, ...why])) return null;
    const opts = pick(r, ["options", "choices"]);
    let i = pick(r, idx);
    if (i === undefined) { const a = pick(r, ans); i = typeof a === "string" && Array.isArray(opts) ? opts.indexOf(a) : -1; if (i < 0) return null; }   // a bare number may count from 1: do not guess
    return [pick(r, ["question", "q"]), opts, i, pick(r, why)];
  },
  items: r => only(r, ["sentence", "en", "wrong", "options", "ar", "arabic", "meaning", ...WHY]) && [pick(r, ["sentence", "en"]), pick(r, ["wrong", "options"]), pick(r, AR), pick(r, WHY)],
};
function fixObject(kind, src, notes) {
  const o = { ...src };
  for (const [from, to] of Object.entries(RENAME[kind])) if (o[from] !== undefined && o[to] === undefined) { o[to] = o[from]; delete o[from]; notes.push(`field "${from}" read as "${to}"`); }
  if (kind === "lesson" && o.ar === undefined && typeof o.title === "string" && /[\u0600-\u06FF]/.test(o.title)) { o.ar = o.title; delete o.title; notes.push('field "title" read as "ar"'); }
  if (kind === "lesson" && typeof o.min === "string" && /^\d+$/.test(o.min)) { o.min = +o.min; notes.push("min: text turned into a number"); }
  if (typeof o.lvl === "string" && /^[ab][12]$/.test(o.lvl)) { o.lvl = o.lvl.toUpperCase(); notes.push("lvl: written in capitals"); }
  for (const f of kind === "lesson" ? ["words", "gloss", "gaps", "quiz"] : ["items"]) if (Array.isArray(o[f])) {
    let n = 0;
    o[f] = o[f].map(r => {
      const t = isObj(r) ? ROWS[f](r) : null;
      if (!t || t.slice(0, 2).some(v => v === undefined)) return r;
      while (t[t.length - 1] === undefined) t.pop();
      n++; return t;
    });
    if (f === "quiz") o.quiz = o.quiz.map(q => {
      if (!Array.isArray(q) || typeof q[2] !== "string" || !Array.isArray(q[1]) || !q[1].includes(q[2])) return q;
      n++; return [q[0], q[1], q[1].indexOf(q[2]), ...q.slice(3)];
    });
    if (n) notes.push(`${f}: ${n} entries turned into the list form ${JSON.stringify(SHAPES[kind][f][0])}`);
  }
  return o;
}

const UPSERT = { upsert_lesson: ["lesson", "lesson", "words"], upsert_grammar_unit: ["unit", "grammar", "items"] };
/** @returns {{args:object, notes:string[], fail?:object}} */
export function prepareArgs(tool, input) {
  const notes = [], schema = tool.inputSchema;
  let a = input === undefined || input === null ? {} : input;
  if (typeof a === "string") { try { a = JSON.parse(a); } catch { /* reported below */ } }
  if (!isObj(a)) return { args: {}, notes, fail: { ok: false, errors: ["arguments: must be a JSON object"], correct_call: callShape(tool) } };
  a = { ...a };
  const up = UPSERT[tool.name];
  if (up) {
    const [key, kind, mark] = up;
    if (a[key] === undefined) {
      const other = ["lesson", "unit", "grammar_unit", "grammar", "content", "data", "object", "item"].find(k => isObj(a[k]) || (typeof a[k] === "string" && a[k].trim().startsWith("{")));
      if (other) { a[key] = a[other]; delete a[other]; notes.push(`"${other}" read as "${key}"`); }
      else if (a[mark] !== undefined || (a.id !== undefined && a.ar !== undefined)) {
        const inner = {}, opts = ["publish", "tier", "sort", "status"];
        for (const k of Object.keys(a)) if (!opts.includes(k)) { inner[k] = a[k]; delete a[k]; }
        a[key] = inner; notes.push(`the fields were sent directly; the server put them inside "${key}"`);
      }
    }
    if (typeof a[key] === "string") {
      try { a[key] = JSON.parse(a[key]); }
      catch (e) { return { args: a, notes, fail: { ok: false, errors: [`${key}: must be a JSON object, not a string (and the string is not valid JSON: ${e.message})`], correct_call: callShape(tool) } }; }
    }
    if (a[key] === undefined || !isObj(a[key])) return { args: a, notes, fail: { ok: false, errors: [`${key}: missing. Send the whole ${key === "unit" ? "grammar unit" : "lesson"} as one JSON object in "${key}"`], correct_call: callShape(tool),
      required_fields: REQUIRED[kind], minimums: MINIMUM[kind] } };
    let o = { ...a[key] };
    for (const k of ["publish", "tier", "sort", "status"]) if (o[k] !== undefined && a[k] === undefined) { a[k] = o[k]; delete o[k]; notes.push(`"${k}" moved out of "${key}" to the call itself`); }
    if (typeof a.status === "string" && a.publish === undefined) {          // status is not an argument here; publish is
      const s = a.status.toLowerCase(), v = STATUS[s] || s;
      if (v === "draft" || v === "published") { a.publish = v === "published"; delete a.status; notes.push(`status "${v}" read as publish:${a.publish}`); }
    }
    if (typeof a.publish === "string" && a.publish.toLowerCase() in BOOL) a.publish = BOOL[a.publish.toLowerCase()];
    a[key] = fixObject(kind, o, notes);
  }
  if (!up && schema.properties.status && typeof a.status === "string") {
    const s = a.status.toLowerCase(), v = STATUS[s] || s;
    if (v !== a.status) { notes.push(`status "${a.status}" read as "${v}"`); a.status = v; }
  }
  const missing = (schema.required || []).filter(k => a[k] === undefined || a[k] === null || a[k] === "");
  if (missing.length) return { args: a, notes, fail: { ok: false, errors: missing.map(k => `${k}: required but missing. ${(schema.properties[k] || {}).description || ""}`.trim()), correct_call: callShape(tool) } };
  const unknown = Object.keys(a).filter(k => !(k in schema.properties));
  if (unknown.length) notes.push(`ignored, not arguments of ${tool.name}: ${unknown.join(", ")} (allowed: ${Object.keys(schema.properties).join(", ") || "none"})`);
  const icon = tool.name.endsWith("_track") ? a.icon : up && isObj(a[up[0]].new_track) ? a[up[0]].new_track.icon : undefined;
  if (typeof icon === "string" && !ICON_NAMES.includes(icon)) notes.push(`icon "${icon}" is not in the app, so learners see a book. Available: ${TRACK_ICONS.join(", ")}`);
  return { args: a, notes };
}

const SAMPLE = { id: "cm-p01", to_track: "cc", topic: "Phrasal Verbs", status: "published", tier: "pro", name: "Phrasal Verbs", email: "learner@example.com", months: 1 };
export function callShape(tool) {
  if (tool.name === "upsert_lesson") return { lesson: SHAPES.lesson };
  if (tool.name === "upsert_grammar_unit") return { unit: SHAPES.grammar };
  if (tool.name === "create_track") return TRACK_SHAPE;
  return Object.fromEntries((tool.inputSchema.required || []).map(k => [k, tool.name.endsWith("_track") && k === "id" ? "cc" : SAMPLE[k] ?? `<${k}>`]));
}

// ---------- 2. explain refusals ----------
const DID_YOU_MEAN = { title: "ar (the Arabic title)", name: "ar (the Arabic title)", titleAr: "ar", arabic_title: "ar", text: "story.text", story_title: "story.title", exercises: "gaps and quiz", questions: "quiz", examples: "note.ex", track: "nothing: the track is the first part of the id", explanation: "note (lesson) or rule (grammar unit)", description: "intro or hook", grammar: "note" };
const TOOL_ALIASES = [[/lesson/, "upsert_lesson"], [/grammar|unit|test|exam|quiz/, "upsert_grammar_unit"], [/track|section|category/, "create_track"], [/publish|status|draft/, "set_status"], [/delete|remove/, "delete_content"], [/guide|help|schema|rules/, "get_authoring_guide"], [/list|content|search|find/, "list_content"]];

export function unknownTool(name, tools) {
  const n = String(name || "").toLowerCase(), hit = TOOL_ALIASES.find(([re]) => re.test(n));
  return { ok: false, error: `there is no tool called "${name}"`, ...(hit ? { use_instead: hit[1] } : {}), available_tools: tools.map(t => t.name),
    next: "Nothing was changed. Call one of the available tools. New to this server? Start with get_authoring_guide." };
}

function suggestTrackId(name, taken) {
  const w = String(name || "").toLowerCase().match(/[a-z]+/g);
  if (!w) return null;
  const base = (w.length > 1 ? w.map(x => x[0]).join("") : w[0].slice(0, 4)).slice(0, 10);
  if (base.length < 2) return null;
  for (let i = 1; i < 10; i++) { const id = i === 1 ? base : base + i; if (!taken.includes(id)) return id; }
  return null;
}

/** adds the reason, the right shape and the next step to a refusal */
export function explain(tool, args, out, ctx) {
  const up = UPSERT[tool.name], errs = Array.isArray(out.errors) ? out.errors : null;
  if (up && errs) {
    const shapes = SHAPES[up[1]], fields = new Set();
    out.errors = errs.map(e => {
      const u = /unknown field "([^"]+)"/.exec(e);
      if (u && DID_YOU_MEAN[u[1]]) return `${e}. You probably mean: ${DID_YOU_MEAN[u[1]]}`;
      const f = /^([a-z_]+)/.exec(e);
      if (f && shapes[f[1]] !== undefined) fields.add(f[1]);
      return e;
    });
    if (fields.size && !out.correct_call) out.correct_shape = Object.fromEntries([...fields].map(f => [f, shapes[f]]));
    delete out.hint;
    out.next = `Nothing was saved, so nothing needs undoing. Fix the ${errs.length === 1 ? "error" : `${errs.length} errors`} above in one go, then call ${tool.name} once with the FULL object (not only the changed parts). ` +
      "If the same error comes back, do not keep guessing: call get_authoring_guide and copy the shape of its real example.";
  } else if (tool.name === "create_track" && errs) {
    const id = suggestTrackId(args.name, ctx.trackIds);
    if (id && errs.some(e => e.startsWith("id:"))) out.suggested_call = { ...args, id };
    out.next = `No track was created. ${out.suggested_call ? "Call create_track again with suggested_call." : "Fix the errors and call create_track again."} If the track you want already exists (see list_tracks), skip this step and upload into it.`;
  } else if (/^no uploaded item/.test(out.error || "") && typeof args.id === "string") {
    const id = args.id;
    if (BUILTIN_LESSON_IDS.includes(id) || BUILTIN_GRAMMAR_IDS.includes(id)) {
      out.error = `"${id}" is built into the app: it exists for learners, but it cannot be read, edited, moved or deleted here`;
      out.next = "Nothing is wrong and nothing was changed. These tools work only on uploaded items (ids with \"-p\", from list_content). To offer another version, upload a new item with its own id.";
    } else {
      const near = ctx.ids.filter(x => x.split("-p")[0] === id.split("-p")[0]).slice(0, 20);
      if (near.length) out.uploaded_ids_with_same_prefix = near;
      out.next = "Nothing was changed. Take the exact id from list_content; do not guess ids.";
    }
  } else if (/^no track/.test(out.error || "")) out.next = "Use one of the ids in tracks. If the subject is new, create its track with create_track (or new_track inside the upload).";
  if (!out.next) out.next = `Nothing was changed. Fix what the error says and call ${tool.name} again once.`;
  return out;
}

export const crashed = (tool, e) => ({ ok: false, error: `the server failed while running ${tool.name}: ${e && e.message || e}`,
  next: "This is a server problem, not a mistake in your input: do not rewrite the content. For an upload, first check with get_content whether it was saved. Try the same call once more; if it fails again, stop and tell the owner this exact message." });

export const QUICK_START = `## Quick start (the whole job in 4 calls)
1. list_tracks: see the tracks and what exists. Is the subject new? Pick a short new id for its own track, e.g. "pv".
2. New subject only: create_track {"id":"pv","name":"Phrasal Verbs","desc":"...","icon":"puzzle"}. No such tool in your list? Put the same object as "new_track" inside the upload in step 3.
3. upsert_lesson {"lesson": {...}} (a story lesson) or upsert_grammar_unit {"unit": {...}} (a rule, drill or test). Copy the shape of the real examples at the end of this guide.
4. The answer has ok:true, status and public_url: tell the owner exactly that and stop.
Every question (gaps, quiz, order, translate, grammar items) needs its "why": the reason the answer is right, in Arabic. Learners see it after every answer. Write it together with the question, not at the end.
Long explanations: full detail, no filler, and laid out in <p> and <ul><li>. Never sentence after sentence in one block.
Lesson with its own drill: upload the grammar unit first, then the lesson with "drill":"g-p-...".

## What is normal here, and what is not
Normal, keep going:
- ok:true: it is saved and checked in the database. Do not upload it again "to be sure".
- similar_content: only a notice. Mention it to the owner; it never blocks and is not a reason to change or skip the work.
- text_normalized or auto_fixed: the server corrected small things and SAVED the item. No second upload needed.
- ok:false with errors: nothing was saved. All problems found are listed together, each with the correct shape. Fix them all, send the full object once.
- "built into the app" or tier "pro": expected, not errors.
Not normal, stop and tell the owner:
- the same error after two corrected tries, "the server failed", "verification failed" or "Unauthorized". Do not loop, do not change the content, and do not say it worked.
Never: send test or empty uploads to learn the format (they would be published to real learners), invent ids, delete or overwrite something to get past an error, or tell the owner that new tracks are impossible.
`;
