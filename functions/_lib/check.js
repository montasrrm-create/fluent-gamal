import { isQuota } from "./ai-errors.js";
import { sha256hex, storeGetJson, storePutJson } from "./store.js";
// AI feedback for /api/check (Workers AI, free tier): the learner's Arabic → English translation, or their
// written answer to the lesson mission. Returns a SHORT verdict the lesson shows under the answer:
//   { status: "correct" | "close" | "wrong", fixed: "corrected English" | "", note: "one or two Arabic lines" }
// Each correction is made once and saved for everyone (D1 store + edge cache): the same answer never costs the AI quota twice.
export const CHECK_VERSION = "v5";
// First model that answers wins; CHECK_MODEL (env) goes first when set.
// Compared on dev 2026-12-10 (llama, mistral-small; gemma/qwen/gpt-oss did not answer in this format): llama-3.3-70b states the rules most accurately.
export const MODELS = ["@cf/meta/llama-3.3-70b-instruct-fp8-fast", "@cf/mistralai/mistral-small-3.1-24b-instruct", "@cf/meta/llama-3.1-8b-instruct-fast"];
export const LIMITS = { answer: 700, ar: 300, ref: 300, q: 400, hint: 300, fixed: 700, note: 260, part: 80 };
const STATUS = ["correct", "close", "wrong"];
const MONTH = 2592000;

const clean = s => String(s ?? "").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").replace(/[ \t]+/g, " ").trim();
const ARABIC = /[؀-ۿ]/;
const LATIN = /[A-Za-z]/;
// loose compare for the free shortcut: same words, ignoring case / punctuation / contractions
export const loose = s => clean(s).toLowerCase().replace(/[’‘`´]/g, "'")
  .replace(/\b(i'm|you're|we're|they're|he's|she's|it's|that's|don't|doesn't|didn't|can't|won't|isn't|aren't)\b/g, m => ({
    "i'm": "i am", "you're": "you are", "we're": "we are", "they're": "they are", "he's": "he is", "she's": "she is", "it's": "it is",
    "that's": "that is", "don't": "do not", "doesn't": "does not", "didn't": "did not", "can't": "cannot", "won't": "will not",
    "isn't": "is not", "aren't": "are not" }[m]))
  .replace(/[^a-z0-9' ]+/g, " ").replace(/\s+/g, " ").trim();

/** Returns {input} or {error, status}. */
export function validate(body) {
  if (!body || typeof body !== "object") return { error: "bad_request", status: 400 };
  const mode = body.mode;
  if (mode !== "translate" && mode !== "mission") return { error: "bad_mode", status: 400 };
  const i = { mode, answer: clean(body.answer), lvl: /^(A1|A2|B1|B2)\+?$/.test(body.lvl || "") ? body.lvl : "B1" };
  if (body.style === "slang") i.style = "slang";   // street-slang lessons (explicit track): judge as natural slang
  if (!i.answer) return { error: "empty", status: 400 };
  if (i.answer.length > LIMITS.answer) return { error: "too_long", status: 413 };
  if (!LATIN.test(i.answer)) return { error: "not_english", status: 422 };
  if (mode === "translate") {
    i.ar = clean(body.ar); i.ref = clean(body.ref);
    if (!i.ar || !ARABIC.test(i.ar) || i.ar.length > LIMITS.ar) return { error: "bad_ar", status: 400 };
    if (i.ref.length > LIMITS.ref) return { error: "bad_ref", status: 400 };
  } else {
    i.q = clean(body.q); i.hint = clean(body.hint);
    if (!i.q || i.q.length > LIMITS.q || i.hint.length > LIMITS.hint) return { error: "bad_q", status: 400 };
  }
  return { input: i };
}

const SYS = `You are a warm, sharp English teacher for Egyptian learners. Reply with ONLY one JSON object, nothing else:
{"status":"correct|close|wrong","fixed":"...","note":"...","wrong":"...","right":"..."}
"wrong" / "right": the single most important mistake: "wrong" = the exact words the learner wrote, "right" = the corrected words (English, 1–5 words each). Both "" when there is no mistake. Never put these two forms in the note.
Any rule you state in the note must explain exactly that wrong → right change and be true. If you are not sure of the rule, say what to change in plain words instead. Do not copy the example notes.
"note" MUST be written in Egyptian colloquial Arabic, in Arabic script (عامية مصرية), friendly, 1–2 short sentences, at most 30 words.
Quote English words inside the Arabic as they are. No emoji. Never write the note in English.
"fixed" is English only, never an explanation.`;

const EX_T = `Examples of good replies:
{"status":"close","fixed":"Our sales have grown every month.","note":"المعنى مظبوط. لما الحاجة بدأت زمان ولسه مستمرة بنستخدم present perfect.","wrong":"is grow","right":"have grown"}
{"status":"correct","fixed":"","note":"ترجمة مظبوطة وطبيعية، واستخدامك لـ turned out في مكانه بالظبط.","wrong":"","right":""}
{"status":"wrong","fixed":"I'm asking for fifty thousand dollars.","note":"الجملة العربي بتتكلم عن إنك طالب فلوس، مش عن عربية. ركّز في المعنى الأول.","wrong":"","right":""}`;
const EX_M = `Examples of good replies:
{"status":"close","fixed":"...the learner's text with small fixes...","note":"البداية قوية وعرّفت نفسك كويس. لما بتوصف حاجة بتحصل دلوقتي مع I لازم am قبل الفعل اللي بـ ing.","wrong":"I asking","right":"I am asking"}
{"status":"correct","fixed":"","note":"إجابة حلوة ومكتملة، وفيها أرقام واضحة. جرّب المرة الجاية تختم بسؤال للـ Sharks.","wrong":"","right":""}`;

const SLANG = `
THIS IS A STREET-SLANG LESSON (African American English, hip-hop, internet and UK slang, swearing). Judge whether the English is NATURAL SLANG that a native speaker would say, not textbook English.
- Slang grammar is CORRECT here: ain't, finna, gonna/wanna, habitual "be" (he be working), dropped is/are (he tired), double negatives (I don't want nothing), y'all, innit. Never "fix" these to formal English.
- Swear words and crude words are normal here: keep them, never censor them with stars, never lecture about politeness.
- "close" = slang used with the wrong meaning or in an unnatural way; put the natural slang in "fixed" and "right".
- The one exception: the learner is Egyptian, so if they write the n-word (nigga/nigger), the note says this is the one word not to say, and "fixed" removes it.`;
const sys = (i, task) => SYS + (i.style === "slang" ? SLANG : "") + task;

export function messages(i) {
  if (i.mode === "translate") return [
    { role: "system", content: sys(i, `
Task: the learner translated an Arabic sentence into English.
- "correct": the meaning is right and the English is natural and grammatical (ANY good wording counts, not only the reference; ignore capitals and final punctuation).
- "close": meaning right but a real grammar/word mistake, or meaning slightly off. A different but correct word choice (became vs turned out, want vs ask for) is NOT a mistake: that is "correct".
- "wrong": meaning wrong or mostly not translated.
- "fixed": "" when correct; otherwise the learner's sentence with the smallest corrections (keep their wording when possible).
- "note": when correct, a short specific praise; otherwise the main mistake and the rule, simply.
${EX_T}`) },
    { role: "user", content: `Arabic: ${i.ar}
Reference translation (one possible answer): ${i.ref || "-"}
Learner (CEFR ${i.lvl}): ${i.answer}

Reply with the JSON only. The note in Egyptian Arabic.` },
  ];
  return [
    { role: "system", content: sys(i, `
Task: the learner wrote a short answer to a speaking/writing task in an English lesson. Judge the ENGLISH and whether it answers the task.
- "correct": answers the task with no real mistakes. "close": answers it with some mistakes. "wrong": off-task or hard to understand.
- "fixed": "" when correct; otherwise the learner's whole text with minimal corrections (keep their ideas, words and length; do not add new content).
- "note": one specific praise of what they did well, then the single most useful improvement (a grammar point with the right form, a better word, or what the task still needs).
${EX_M}`) },
    { role: "user", content: `Task: ${i.q}${i.hint ? `
Task hint (Arabic): ${i.hint}` : ""}
Learner (CEFR ${i.lvl}):
${i.answer}

Reply with the JSON only. The note in Egyptian Arabic.` },
  ];
}

// models answer {response: string | object}; take the first {...} and keep only what we show
export function parseReply(out) {
  let r = out && typeof out === "object" && "response" in out ? out.response : out;
  if (typeof r === "string") {
    const m = r.replace(/```(?:json)?/g, "").match(/\{[\s\S]*\}/);
    if (!m) return null;
    try { r = JSON.parse(m[0]); } catch { return null; }
  }
  if (!r || typeof r !== "object") return null;
  const status = STATUS.includes(String(r.status).toLowerCase()) ? String(r.status).toLowerCase() : null;
  const note = clean(r.note).slice(0, LIMITS.note);
  if (!status || !note || !ARABIC.test(note)) return null;   // the note must be Arabic; otherwise try the next model
  let fixed = clean(r.fixed).slice(0, LIMITS.fixed);
  if (status === "correct" || ARABIC.test(fixed)) fixed = "";
  const part = v => clean(v).slice(0, LIMITS.part);
  let wrong = part(r.wrong), right = part(r.right);
  if (!wrong || !right || wrong.toLowerCase() === right.toLowerCase() || ARABIC.test(wrong + right) || status === "correct") wrong = right = "";
  return { status, fixed, note: note.replace(/\p{Extended_Pictographic}/gu, "").trim(), wrong, right };
}

// The answer is keyed by its loose form (case, punctuation, spacing, contractions ignored), so "i'm happy"
// and "I am happy." share one entry: the same correction for every user who writes it.
export async function cacheUrl(origin, i) {
  const hex = await sha256hex(JSON.stringify([CHECK_VERSION, i.mode, i.lvl, i.ar || "", i.ref || "", i.q || "", i.hint || "", loose(i.answer) || i.answer, ...(i.style ? [i.style] : [])]));
  return `${origin}/api/check/__cache/${CHECK_VERSION}/${hex}`;
}
const storeKey = url => "check/" + url.split("/__cache/")[1];

const cachedJson = o => new Response(JSON.stringify(o), { headers: { "content-type": "application/json", "cache-control": `public, max-age=${MONTH}` } });
const json = (o, status = 200, extra = {}) => new Response(JSON.stringify(o), { status, headers: {
  "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...extra } });

/**
 * POST /api/check  {mode:"translate", ar, ref, answer, lvl} | {mode:"mission", q, hint, answer, lvl}
 * opts: { cache (Cache API object, default caches.default), waitUntil }
 * Any non-200 tells the client to show its offline fallback (the reference answer / "try later").
 */
export async function handleCheck(request, env, opts = {}) {
  if (request.headers.get("sec-fetch-site") === "cross-site") return json({ error: "forbidden" }, 403);
  let body;
  try { const t = await request.text(); if (t.length > 4000) return json({ error: "too_long" }, 413); body = JSON.parse(t); }
  catch { return json({ error: "bad_json" }, 400); }
  const v = validate(body);
  if (v.error) return json({ error: v.error }, v.status);
  const i = v.input;

  // free shortcut: the reference itself, word for word
  if (i.mode === "translate" && i.ref && loose(i.answer) === loose(i.ref))
    return json({ status: "correct", fixed: "", note: "ترجمة مظبوطة بالظبط، برافو عليك." , src: "exact" });

  // dev previews only: {"model":"@cf/..."} in the body tries that model first, uncached (for comparing models)
  const trial = /^dev\./.test(new URL(request.url).hostname) && typeof body.model === "string" && /^@cf\/[\w.\/-]+$/.test(body.model) ? body.model : null;
  const cache = trial ? null : opts.cache !== undefined ? opts.cache : (globalThis.caches && globalThis.caches.default) || null;
  const key = await cacheUrl(new URL(request.url).origin, i);
  const later = p => { const q = Promise.resolve(p).catch(() => {}); if (opts.waitUntil) opts.waitUntil(q); return q; };
  const skipEdge = /^dev\./.test(new URL(request.url).hostname) && request.headers.get("x-skip-edge") === "1";   // dev: test the D1 copy
  if (cache && !skipEdge) {
    const hit = await cache.match(key).catch(() => null);
    if (hit) { const o = await hit.json().catch(() => null); if (o) return json({ ...o, src: "cache" }); }
  }
  // permanent copy shared by all users and data centers (D1); refill the edge copy from it
  const saved = trial ? null : await storeGetJson(env, storeKey(key));
  if (saved && saved.status) {
    if (cache) later(cache.put(key, cachedJson(saved)));
    return json({ ...saved, src: "db" });
  }
  // AI off for learners until there is revenue (Gamal 2026-12-10): stored verdicts above still answer; nothing new is generated
  if (env.AI_FEATURES !== "on") return json({ error: "ai_off" }, 503);
  if (!env.AI) return json({ error: "ai_unavailable" }, 503);

  const models = [...new Set([trial, env.CHECK_MODEL, ...MODELS].filter(Boolean))];
  const errs = [];
  for (const model of models) {
    let r = null;
    try { r = parseReply(await env.AI.run(model, { messages: messages(i), max_tokens: 400, temperature: 0.2 })); }
    catch (e) { r = null; errs.push(e); }
    if (!r) continue;
    if (!trial) {
      if (cache) later(cache.put(key, cachedJson(r)));
      later(storePutJson(env, storeKey(key), "check", r));
    }
    return json({ ...r, src: "ai", model: model.split("/").pop() });
  }
  if (errs.length === models.length && errs.every(isQuota)) return json({ error: "ai_quota" }, 503);
  return json({ error: "ai_failed" }, 502);
}
