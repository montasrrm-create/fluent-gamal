// FluentVibes content-management rules (one copy for every AI that connects) + a small topic-similarity check.
// The rules are served three ways: server `instructions` (short), resource fluentvibes://content-rules and prompt
// content_management_rules (full). The ones that can be enforced are ALSO enforced in code (mcp.js), not only asked nicely.

export const RULES = [
  "Always publish newly created content by default.",
  "Only create drafts when the platform owner explicitly requests draft status (publish:false).",
  "Never place new subject matter inside an existing track unless the owner explicitly requests it.",
  "Every new independent learning subject gets its own dedicated track (create_track first, then the content; if your app does not show create_track, put new_track:{id,name,desc} inside the uploaded lesson/unit). Never tell the owner that only existing tracks can be used.",
  "Always inspect existing tracks and content (list_tracks, list_content, check_content_similarity) before creating new material.",
  "Warn the owner about similar or overlapping topics before proceeding.",
  "Similarity is not permission to merge, replace, or skip the new content.",
  "Never silently change the track of existing content: use move_content, only when the owner asks.",
  "Preserve existing content unless the owner explicitly requests editing, moving, or deletion.",
  "After uploading, verify that the content exists and report its actual publication status and track (the tool answer is read back from the database).",
  "Do not claim that a track or lesson was created or published until the server confirms success (ok:true).",
  "Avoid unnecessary confirmation questions. Follow the owner's established defaults and execute the requested work.",
  "Write Arabic + English text so it reads correctly (the server fixes the mechanical part, but word order is yours): Arabic sentences take Arabic punctuation (، ؛ ؟); keep a multi-word English term whole and in English word order (\"عن الـSystem Architecture\", never \"عن Architecture الـSystem\"); Western digits only; never add <bdi>, dir=, lang=, style= or invisible direction marks (the app isolates English runs by itself); keep an English example sentence in its own field or quotes instead of splicing it into the middle of an Arabic sentence.",
  "Every question explains itself: gaps, quiz (opinion questions too), order, translate and grammar items all carry a \"why\" in Egyptian Arabic: the rule or the clue in the sentence that makes the answer right, and why the tempting wrong choice fails. The learner sees it after a right and after a wrong answer. Uploads without it are refused.",
  "Explain rules and texts in full, with no filler, and lay them out: one idea per <p>, points in <ul><li>, formulas in <div class=\"formula\">. Never pile sentences one after another in one paragraph (refused).",
];

export const RULES_TEXT = "FluentVibes Content Management Rules\n\n" + RULES.map((r, i) => `${i + 1}. ${r}`).join("\n") +
  "\n\nWhat the server itself enforces: new items are published unless publish:false; a lesson/unit must belong to an existing track" +
  " (ids are '<track>-p...'), so a new subject needs create_track first; the track of existing content changes only through move_content;" +
  " every upload answer returns the status and track read back from the database; new items return similarity warnings (they never block)." +
  " Text hygiene (rule 13) is enforced too: the server normalizes every string before storing it (invisible marks, <bdi>/dir/style, Arabic-Indic digits, Latin ? , ; after Arabic words, spacing),"+
  " answers with text_normalized listing what it changed, and rejects the one thing it cannot fix by machine (English word + الـ + English word); stored content is normalized again when served; normalize_content backfills old rows.";

export const INSTRUCTIONS = "Write and manage English lessons and grammar units (also tests) for FluentVibes, an app for Egyptian Arabic speakers. " +
  "Always call get_authoring_guide first and follow it exactly (it starts with a 4-step quick start and what is normal or not). " +
  "Every refusal lists all problems with the correct shape and a next step: do what next says, never probe with test uploads. Before creating anything call list_tracks and list_content, and check_content_similarity for a new subject. " +
  "RULES (same for every AI; full text in resource fluentvibes://content-rules): new content is PUBLISHED by default (draft only if the owner explicitly asks, publish:false); " +
  "every new independent subject gets its OWN track via create_track, never merged into an existing track unless the owner says so; " +
  "warn the owner about similar existing topics but still do what was asked; never move or change existing content silently (move_content only on request); " +
  "after uploading report the status and track the server returned and never claim success before ok:true. Do not ask needless confirmation questions. " +
  "EVERY question needs its \"why\" (Arabic reason the answer is right; shown after every answer; required). Explanations: full detail, no filler, laid out in <p>/<ul><li>, never a wall of sentences. " +
  "TEXT: in Arabic sentences use Arabic punctuation (، ؛ ؟), keep multi-word English terms whole and in English word order (\"عن الـSystem Architecture\"), Western digits only, never <bdi>/dir/style/invisible marks: the server normalizes text itself and reports text_normalized, but cannot fix word order. " +
  "The owner also manages Pro subscriptions here (grant_pro / revoke_pro / list_subscriptions) by the learner's Google email, " +
  "and watches what breaks for learners with error_report (problems grouped, most widespread first) and error_events (the raw events of one problem).";

// ---------- similarity ----------
const STOP = new Set(("a an the and or of for to in on at with by from is are be your you my our english lesson lessons unit units track " +
  "اللي ده دي دول في على من عن مع ال و او أو الى إلى لـ ب ك درس دروس وحدة قسم مسار انجليزي إنجليزي الانجليزي الإنجليزي").split(" "));

const norm = s => String(s || "").toLowerCase()
  .replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/[^a-z0-9\u0600-\u06FF\s]/g, " ").replace(/\s+/g, " ").trim();

// words/phrases that mean the same thing in a learner-facing topic name; each group collapses to one concept token
const CONCEPTS = [
  ["customer service", "customer care", "customer support", "call center", "call centre", "contact center", "helpdesk", "help desk", "support agent",
    "خدمة العملاء", "كول سنتر", "كول سنتر", "مركز اتصال", "الدعم", "دعم العملاء", "سيرفس"],
  ["business", "company", "startup", "entrepreneur", "marketing", "sales", "بيزنس", "شركة", "شركات", "ماركتينج", "مبيعات", "بيع"],
  ["interview", "job interview", "cv", "resume", "hiring", "مقابلة", "انترفيو", "إنترفيو", "وظيفة", "توظيف"],
  ["technical", "tech", "it support", "programming", "coding", "developer", "software", "برمجة", "تكنولوجيا", "تقني", "تقنية"],
  ["speaking", "conversation", "small talk", "talk", "dialogue", "كلام", "محادثة", "ارتجالي", "حوار"],
  ["travel", "airport", "hotel", "tourism", "سفر", "مطار", "فندق", "سياحة"],
  ["email", "writing", "letter", "emails", "كتابة", "ايميل", "إيميل", "رسالة", "رسائل"],
  ["negotiation", "price", "deal", "تفاوض", "سعر", "صفقة"],
  ["slang", "street", "rap", "battle", "سلانج", "شارع", "راب"],
  ["personality", "psychology", "relationships", "شخصية", "شخصيات", "علاقات", "نفسية"],
];
const CONCEPT_OF = (() => {
  const m = new Map();
  CONCEPTS.forEach((g, i) => g.forEach(p => m.set(norm(p), "c" + i)));
  return m;
})();

/** concept tokens + plain word tokens of a text */
export function terms(text) {
  let t = norm(text);
  const out = new Set();
  // multi-word concept phrases first (longest match), then single words
  for (const [p, c] of CONCEPT_OF) if (p.includes(" ") && t.includes(p)) { out.add(c); t = t.split(p).join(" "); }
  for (const w of t.split(" ")) {
    if (w.length < 3 || STOP.has(w)) continue;
    const c = CONCEPT_OF.get(w);
    out.add(c || (/^[a-z]+$/.test(w) ? w.replace(/(ing|es|s)$/, "") : w.replace(/^ال/, "")));
  }
  out.delete(undefined);
  return out;
}

/** overlap score 0..1 (shared / smaller set), and the shared terms (concept tokens shown by their first member) */
function overlap(a, b) {
  if (!a.size || !b.size) return { score: 0, shared: [] };
  const shared = [...a].filter(x => b.has(x));
  return { score: shared.length / Math.min(a.size, b.size), shared };
}
const label = tok => /^c\d+$/.test(tok) ? CONCEPTS[+tok.slice(1)][0] : tok;

/**
 * Compare a new subject with existing tracks and content.
 * @param {{topic:string, tracks:Array<{id,name,desc,builtin?:boolean,titles:string[]}>, items:Array<{id,track,title,status}>}} p
 * Warning-only: the caller still creates what the owner asked for.
 */
export function similarity({ topic, tracks, items }) {
  const q = terms(topic);
  const similar_tracks = [], similar_items = [];
  for (const t of tracks) {
    const own = overlap(q, terms(`${t.name} ${t.desc || ""}`));
    const inner = overlap(q, terms(t.titles.join(" ")));
    const score = Math.max(own.score, inner.score * 0.8);
    const shared = [...new Set([...own.shared, ...inner.shared])].map(label);
    if (score >= 0.34 && shared.length) similar_tracks.push({ id: t.id, name: t.name, builtin: !!t.builtin, score: +score.toFixed(2),
      why: `shares: ${shared.join(", ")}${own.score < inner.score * 0.8 ? " (found in lesson titles inside this track)" : ""}` });
  }
  for (const it of items) {
    const { score, shared } = overlap(q, terms(it.title));
    if (score >= 0.5 && shared.length) similar_items.push({ id: it.id, track: it.track, title: it.title, status: it.status, score: +score.toFixed(2), why: `shares: ${shared.map(label).join(", ")}` });
  }
  similar_tracks.sort((a, b) => b.score - a.score); similar_items.sort((a, b) => b.score - a.score);
  const top = similar_tracks.slice(0, 5), topItems = similar_items.slice(0, 8);
  return {
    similar: top.length > 0 || topItems.length > 0, heuristic: "keyword/concept overlap, not meaning; use it as a prompt to look, not as a verdict",
    similar_tracks: top, similar_items: topItems,
    suggestions: top.length ? [
      "Tell the owner about the overlap, then do what was asked: a new subject still gets its own track.",
      `If the owner wants to link or merge with "${top[0].name}" (${top[0].id}), that is their call: use move_content for existing items.`] : [],
  };
}
