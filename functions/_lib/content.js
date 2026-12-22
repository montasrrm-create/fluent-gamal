// AI-authored content: strict validators + the authoring guide served by the MCP tool get_authoring_guide.
// The validators accept EXACTLY what js/lesson.js and js/drill.js can run, so a bad upload is refused
// here with a message the authoring AI can fix from, instead of breaking a learner's screen.
import { bidiLint } from "./bidi-lint.js";
import { QUICK_START } from "./friendly.js";
import { TRACK_IDS, TRACKS_INFO, BUILTIN_LESSON_IDS, BUILTIN_GRAMMAR_IDS, EXAMPLE_LESSON, EXAMPLE_GRAMMAR } from "./builtin-ids.js";

// CEFR level of every uploaded item (required): content is picked by level after the placement test
export const LEVELS = ["A1", "A2", "B1", "B2"];
const ARABIC = /[\u0600-\u06FF]/;
export const MAX_JSON = 200 * 1024;

const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u200D\u20E3]/u;
// rich() in common.js turns these 4 markers into icons; they are the only symbols allowed, and only in rich-HTML fields
const RICH_MARKERS = /❌\uFE0F?|✅\uFE0F?|✔\uFE0F?|⚠\uFE0F?|💡/gu;
const RICH_TAGS = new Set(["b", "i", "em", "strong", "br", "span", "div", "p", "ul", "ol", "li", "small", "code", "s"]);
const RICH_CLASSES = new Set(["en", "formula"]);

export const lessonIdRegex = (ids = TRACK_IDS) => new RegExp(`^(${ids.join("|")})-p[a-z0-9]+(-[a-z0-9]+)*$`);
export const lessonIdRe = lessonIdRegex();
/** id of a track created with create_track: lowercase letters/digits, no dash (lesson ids start with "<track>-p"); "g" is the grammar prefix */
export const trackIdRe = /^[a-z][a-z0-9]{1,11}$/;
const NEW_TRACK_HINT = "a lesson needs an existing track: if this is a NEW subject, call create_track first (never reuse a track of a different subject). No create_track tool in your list? Create the track inside this same upload: add new_track:{\"id\":\"xx\",\"name\":\"...\",\"desc\":\"...\"} to the object and use that id";
export const grammarIdRe = /^g-p-[a-z0-9]+(-[a-z0-9]+)*$/;

// ---------- small checkers (each pushes "path: problem" into errs) ----------
function ctx() {
  const errs = [];
  const isStr = v => typeof v === "string";
  const T = {
    errs,
    /** plain text: rendered through esc(), so HTML would show literally and emoji are stripped */
    plain(path, v, { min = 1, max = 300, optional = false } = {}) {
      if (v === undefined && optional) return false;
      if (!isStr(v)) { errs.push(`${path}: must be a string`); return false; }
      if (v.trim().length < min) { errs.push(`${path}: must not be empty${min > 1 ? ` (at least ${min} characters)` : ""}`); return false; }
      if (v.length > max) errs.push(`${path}: too long (${v.length} > ${max} characters)`);
      if (/[<>]/.test(v)) errs.push(`${path}: plain text only, no HTML tags or < > characters`);
      if (EMOJI.test(v)) errs.push(`${path}: no emoji allowed (the UI uses icons, never emoji)`);
      if (v !== v.trim()) errs.push(`${path}: remove leading/trailing spaces`);
      return true;
    },
    /** rich HTML: rendered through rich(); small whitelist of tags, only class="en" / "formula" */
    rich(path, v, { max = 1500, optional = false } = {}) {
      if (v === undefined && optional) return false;
      if (!isStr(v) || !v.trim()) { errs.push(`${path}: must be a non-empty string`); return false; }
      if (v.length > max) errs.push(`${path}: too long (${v.length} > ${max} characters)`);
      if (EMOJI.test(v.replace(RICH_MARKERS, ""))) errs.push(`${path}: no emoji allowed (only the markers ❌ ✅ ⚠️ 💡, which become icons)`);
      for (const m of v.matchAll(/<\s*(\/?)\s*([a-zA-Z0-9]+)([^>]*)>/g)) {
        const tag = m[2].toLowerCase(), attrs = m[3].trim().replace(/\/$/, "").trim();
        if (!RICH_TAGS.has(tag)) { errs.push(`${path}: tag <${tag}> not allowed (allowed: ${[...RICH_TAGS].join(", ")})`); continue; }
        if (!attrs) continue;
        const cm = /^class\s*=\s*(["'])([a-z ]+)\1$/.exec(attrs);
        if (m[1] || !cm || !cm[2].split(" ").filter(Boolean).every(c => RICH_CLASSES.has(c)))
          errs.push(`${path}: attributes not allowed on <${tag}> except class="en" or class="formula" (got: ${attrs.slice(0, 60)})`);
      }
      if (/<[^>]*$|^[^<]*>/.test(v.replace(/<[^<>]*>/g, ""))) errs.push(`${path}: unbalanced < or > (write &lt; / &gt; for literal signs)`);
      return true;
    },
    /** the explanation shown after EVERY answer, right or wrong: required for new uploads (stored older items may lack it) */
    why(path, v, need, max = 800) {
      if (v === undefined || v === null || v === "") {
        if (need) errs.push(`${path}: missing explanation. Every question needs one: in Egyptian Arabic, why this answer is right (the rule or the clue in the sentence) and why the tempting wrong choice fails`);
        return;
      }
      if (!T.rich(path, v, { max })) return;
      const txt = v.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
      if (need && (txt.length < 20 || !ARABIC.test(txt))) errs.push(`${path}: too thin to teach anything (${txt.length} characters). Write the reason in Arabic: the rule or the clue in the sentence, not just "صح" or the translation`);
      if (need) T.layout(path, v);
    },
    /** long explanations must be laid out: no wall of sentences one after another on the same line */
    layout(path, v) {
      if (typeof v !== "string") return;
      for (const b of v.split(/<\/?(?:p|br|div|ul|ol|li)\b[^>]*>/i)) {
        const line = b.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim(), n = (line.match(/[^\s.][.؟!](?=\s|$)/g) || []).length;
        if (line.length > 260 && n >= 3) errs.push(`${path}: ${n} sentences run on in one paragraph (near "${line.slice(0, 40)}…"). Lay it out: one idea per <p>, points as <ul><li>, the formula in <div class="formula">`);
      }
    },
    arr(path, v, { min = 1, max = 50, optional = false } = {}) {
      if (v === undefined && optional) return false;
      if (!Array.isArray(v)) { errs.push(`${path}: must be an array`); return false; }
      if (v.length < min) errs.push(`${path}: needs at least ${min} entries (has ${v.length})`);
      if (v.length > max) errs.push(`${path}: at most ${max} entries (has ${v.length})`);
      return true;
    },
    obj(path, v, allowed) {
      if (!v || typeof v !== "object" || Array.isArray(v)) { errs.push(`${path}: must be an object`); return false; }
      for (const k of Object.keys(v)) if (!allowed.includes(k)) errs.push(`${path}: unknown field "${k}" (allowed: ${allowed.join(", ")})`);
      return true;
    },
    int(path, v, lo, hi) {
      if (!Number.isInteger(v) || v < lo || v > hi) errs.push(`${path}: must be an integer from ${lo} to ${hi}`);
    },
    sentence(path, v, max = 200) {
      if (!T.plain(path, v, { max })) return;
      if (/\s{2,}/.test(v)) errs.push(`${path}: use single spaces between words`);
    },
  };
  return T;
}

// ---------- lesson ----------
const LESSON_KEYS = ["id", "ar", "lvl", "min", "intro", "drill", "words", "story", "note", "gaps", "quiz", "order", "shadow", "mission", "skill", "translate", "gloss", "clips"];

// mixed Arabic/English writing rules (functions/_lib/bidi-lint.js): checked on every string of an upload,
// so text that would show reversed or with the wrong punctuation never reaches the app
const BIDI_MSG = {
  W2: "Latin , ; ? right after an Arabic word: use the Arabic ، ؛ ؟",
  W2b: "an Arabic sentence ending in ONE English word + \"?\": use ؟ (\"هل نحتاج Cache؟\")",
  W1: "English word + الـ + English word reads reversed: keep the English term whole (\"عن الـSystem Architecture\")",
  W8: "Arabic-Indic digits (٠-٩): use 0-9",
};
function bidiCheck(obj, E, path = "") {
  if (typeof obj === "string") { for (const p of bidiLint(obj)) E.push(`${path || "text"}: ${BIDI_MSG[p.rule]} (near "${p.at}")`); return; }
  if (obj && typeof obj === "object") for (const [k, v] of Object.entries(obj)) bidiCheck(v, E, path ? (Array.isArray(obj) ? `${path}[${k}]` : `${path}.${k}`) : k);
}

/** @param {{why?:boolean}} opt why:false = content stored before explanations became required (move_content, built-in checks)
 *  @returns {{ok:boolean, errors:string[]}} */
export function validateLesson(L, trackIds = TRACK_IDS, { why: need = true } = {}) {
  const T = ctx(), E = T.errs;
  if (!T.obj("lesson", L, LESSON_KEYS)) return { ok: false, errors: E };

  if (typeof L.id !== "string" || !lessonIdRegex(trackIds).test(L.id))
    E.push(`id: must look like "<track>-p<number or slug>", e.g. "hp-p01" or "st-p02" (lowercase; track one of ${trackIds.join(", ")}; ${NEW_TRACK_HINT})`);
  else if (BUILTIN_LESSON_IDS.includes(L.id)) E.push(`id: "${L.id}" is a built-in lesson id`);
  T.plain("ar", L.ar, { min: 3, max: 120 });
  if (!LEVELS.includes(L.lvl)) E.push(`lvl: required CEFR level, one of ${LEVELS.join(", ")}`);
  T.int("min", L.min, 3, 30);
  T.rich("intro", L.intro, { optional: true, max: 800 });
  if (L.drill !== undefined && !(typeof L.drill === "string" && (BUILTIN_GRAMMAR_IDS.includes(L.drill) || grammarIdRe.test(L.drill))))
    E.push(`drill: must be a built-in grammar unit id (${BUILTIN_GRAMMAR_IDS.join(", ")}) or an uploaded one ("g-p-...")`);

  // words: [english, arabic meaning, example?]
  const keys = new Set();
  if (T.arr("words", L.words, { min: 4, max: 14 })) L.words.forEach((w, i) => {
    const p = `words[${i}]`;
    if (!Array.isArray(w) || w.length < 2 || w.length > 3) { E.push(`${p}: must be ["english", "arabic meaning"] or ["english", "arabic meaning", "example sentence"]`); return; }
    if (T.plain(`${p}[0]`, w[0], { max: 40 })) {
      const k = w[0].toLowerCase();
      if (keys.has(k)) E.push(`${p}[0]: duplicate word "${w[0]}"`);
      keys.add(k);
    }
    T.plain(`${p}[1]`, w[1], { max: 80 });
    if (w.length === 3) T.sentence(`${p}[2]`, w[2], 160);
  });

  // gloss (optional, ≤40): [english, arabic] — harder words, phrasal verbs and slang in the story that are NOT practised.
  // They are tappable in the story like lesson words (the learner always sees the meaning), but stay out of the exercises.
  const gkeys = new Set();
  if (L.gloss !== undefined && T.arr("gloss", L.gloss, { min: 1, max: 40 })) L.gloss.forEach((g, i) => {
    const p = `gloss[${i}]`;
    if (!Array.isArray(g) || g.length !== 2) { E.push(`${p}: must be ["english", "arabic meaning"]`); return; }
    if (T.plain(`${p}[0]`, g[0], { max: 40 })) {
      const k = g[0].toLowerCase();
      if (keys.has(k)) E.push(`${p}[0]: "${g[0]}" is already in words (keep it in one list)`);
      else if (gkeys.has(k)) E.push(`${p}[0]: duplicate "${g[0]}"`);
      gkeys.add(k);
    }
    T.plain(`${p}[1]`, g[1], { max: 80 });
  });

  // clips (optional, 1–8): moments of an official YouTube video played inside the lesson (the real voice and words,
  // never written out), each with our own Arabic explanation and the key words: {yt, start, end, title, html, terms?}
  if (L.clips !== undefined && T.arr("clips", L.clips, { min: 1, max: 8 })) L.clips.forEach((c, i) => {
    const p = `clips[${i}]`;
    if (!T.obj(p, c, ["yt", "start", "end", "title", "html", "terms"])) return;
    if (!(typeof c.yt === "string" && /^[A-Za-z0-9_-]{11}$/.test(c.yt))) E.push(`${p}.yt: the 11-character YouTube video id`);
    T.int(`${p}.start`, c.start, 0, 36000);
    if (!(Number.isInteger(c.end) && c.end > c.start && c.end - c.start <= 90)) E.push(`${p}.end: seconds, after start, at most 90 s later`);
    T.plain(`${p}.title`, c.title, { max: 100 });
    if (T.rich(`${p}.html`, c.html, { max: 3000 }) && need) T.layout(`${p}.html`, c.html);
    if (c.terms !== undefined && T.arr(`${p}.terms`, c.terms, { min: 1, max: 10 })) c.terms.forEach((t, j) => {
      if (!Array.isArray(t) || t.length !== 2) E.push(`${p}.terms[${j}]: must be ["english", "arabic meaning"]`);
      else { T.plain(`${p}.terms[${j}][0]`, t[0], { max: 40 }); T.plain(`${p}.terms[${j}][1]`, t[1], { max: 80 }); }
    });
  });

  // story: {title, text} with [shown] or [shown|word] links to the words list (or the gloss)
  if (T.obj("story", L.story, ["title", "text"])) {
    T.plain("story.title", L.story.title, { max: 100 });
    const tx = L.story.text;
    if (T.plain("story.text", tx, { min: 300, max: 4000 })) {
      const links = [...tx.matchAll(/\[([^\]|]+)(?:\|([^\]]+))?\]/g)];
      const rest = tx.replace(/\[([^\]|]+)(?:\|([^\]]+))?\]/g, "");
      if (/[\[\]|]/.test(rest)) E.push(`story.text: stray "[", "]" or "|" — word links must be exactly [shown] or [shown|word from words list]`);
      if (links.length < 3) E.push(`story.text: mark at least 3 lesson words as [word] or [shown form|word]`);
      for (const m of links) {
        const shown = m[1], key = (m[2] || m[1]).toLowerCase();
        if (shown !== shown.trim() || (m[2] && m[2] !== m[2].trim())) E.push(`story.text: "[${m[0].slice(1, -1)}]" has spaces next to [ ] or |`);
        if (!keys.has(key) && !gkeys.has(key)) E.push(`story.text: "${m[0]}" does not match any words[i][0] or gloss[i][0]. ${m[2] ? `"${m[2]}" must equal a word exactly` : `Write it as [${shown}|base word] where base word equals a words[i][0] exactly`} (words: ${[...keys].join(", ")})`);
      }
      const used = new Set(links.map(m => (m[2] || m[1]).toLowerCase()));
      const gunused = [...gkeys].filter(k => !used.has(k));
      if (gunused.length) E.push(`story.text: every gloss entry must be linked in the story (not linked: ${gunused.join(", ")})`);
      const unused = [...keys].filter(k => !used.has(k));
      if (keys.size && unused.length > Math.floor(keys.size / 2)) E.push(`story.text: most lesson words never appear as links in the story (missing: ${unused.join(", ")})`);
    }
  }

  // note (optional): {title, html, ex?}
  if (L.note !== undefined && T.obj("note", L.note, ["title", "html", "ex"])) {
    T.plain("note.title", L.note.title, { max: 100 });
    if (T.rich("note.html", L.note.html, { max: 6000 }) && need) T.layout("note.html", L.note.html);
    if (T.arr("note.ex", L.note.ex, { min: 1, max: 5, optional: true })) L.note.ex.forEach((s, i) => T.sentence(`note.ex[${i}]`, s, 160));
  }

  // gaps: [sentence with exactly one ___, answer]; the answer chips are all answers of the step
  if (T.arr("gaps", L.gaps, { min: 3, max: 10 })) {
    L.gaps.forEach((g, i) => {
      const p = `gaps[${i}]`;
      if (!Array.isArray(g) || g.length < 2 || g.length > 3) { E.push(`${p}: must be ["sentence with ___ for the gap", "answer", "why this answer is right (Arabic)"]`); return; }
      T.why(`${p}[2]`, g[2], need);
      if (T.plain(`${p}[0]`, g[0], { max: 220 }) && g[0].split("___").length !== 2) E.push(`${p}[0]: must contain exactly one "___" (three underscores)`);
      if (T.plain(`${p}[1]`, g[1], { max: 40 }) && g[1].includes("_")) E.push(`${p}[1]: the answer must not contain "_"`);
    });
    if (L.gaps.every(g => Array.isArray(g)) && new Set(L.gaps.map(g => g[1])).size < 2)
      E.push(`gaps: needs at least 2 different answers (all answers are shown as the choices)`);
  }

  // quiz: [question, options[], correct index or -1 for opinion, why? (rich)]
  if (T.arr("quiz", L.quiz, { min: 2, max: 8 })) L.quiz.forEach((q, i) => {
    const p = `quiz[${i}]`;
    if (!Array.isArray(q) || q.length < 3 || q.length > 4) { E.push(`${p}: must be ["question", ["option", ...], correctIndex, "why this answer is right (Arabic)"]`); return; }
    T.plain(`${p}[0]`, q[0], { max: 220 });
    if (T.arr(`${p}[1]`, q[1], { min: 2, max: 5 })) {
      q[1].forEach((o, k) => T.plain(`${p}[1][${k}]`, o, { max: 120 }));
      if (new Set(q[1]).size !== q[1].length) E.push(`${p}[1]: options must be different from each other`);
      if (!(q[2] === -1 || (Number.isInteger(q[2]) && q[2] >= 0 && q[2] < q[1].length)))
        E.push(`${p}[2]: must be the 0-based index of the right option (0..${q[1].length - 1}), or -1 for an opinion question with no wrong answer`);
    }
    T.why(`${p}[3]`, q[3], need);
  });

  // order (optional): {en, ar} — the learner sees the Arabic and rebuilds the English word by word (split on single spaces)
  if (T.arr("order", L.order, { min: 1, max: 6, optional: true })) L.order.forEach((o, i) => {
    const p = `order[${i}]`;
    if (typeof o === "string") { E.push(`${p}: must be {"en": "English sentence", "ar": "its Arabic translation"} — a bare string has no Arabic`); return; }
    if (!T.obj(p, o, ["en", "ar", "why"])) return;
    T.why(`${p}.why`, o.why, need);
    T.sentence(`${p}.en`, o.en, 120);
    if (typeof o.en === "string") { const n = o.en.split(" ").length; if (n < 3 || n > 14) E.push(`${p}.en: needs 3 to 14 words (has ${n})`); }
    if (T.plain(`${p}.ar`, o.ar, { min: 3, max: 200 }) && !ARABIC.test(o.ar)) E.push(`${p}.ar: must be the Arabic (Egyptian) translation of en`);
  });
  if (T.arr("shadow", L.shadow, { min: 1, max: 6, optional: true })) L.shadow.forEach((s, i) => T.sentence(`shadow[${i}]`, s, 160));
  if (L.mission !== undefined) {
    if (!Array.isArray(L.mission) || L.mission.length < 1 || L.mission.length > 2) E.push(`mission: must be ["English task/question", "Arabic hint (optional)"]`);
    else { T.plain("mission[0]", L.mission[0], { max: 300 }); if (L.mission.length === 2) T.plain("mission[1]", L.mission[1], { max: 300 }); }
  }
  // skill (optional): the non-English takeaway of the lesson (business sense, character analysis, persuasion…)
  if (L.skill !== undefined && T.obj("skill", L.skill, ["name", "title", "html", "terms"])) {
    T.plain("skill.name", L.skill.name, { min: 3, max: 40 });
    T.plain("skill.title", L.skill.title, { min: 3, max: 100 });
    if (T.rich("skill.html", L.skill.html, { max: 4000 }) && need) T.layout("skill.html", L.skill.html);
    if (T.arr("skill.terms", L.skill.terms, { min: 2, max: 5, optional: true })) L.skill.terms.forEach((t, i) => {
      if (!Array.isArray(t) || t.length !== 2) { E.push(`skill.terms[${i}]: must be ["English term", "Arabic meaning"]`); return; }
      T.plain(`skill.terms[${i}][0]`, t[0], { max: 60 }); T.plain(`skill.terms[${i}][1]`, t[1], { max: 120 });
    });
  }
  // translate (optional): Arabic → English, the learner types it and AI checks it against the reference
  if (T.arr("translate", L.translate, { min: 1, max: 4, optional: true })) L.translate.forEach((o, i) => {
    const p = `translate[${i}]`;
    if (!T.obj(p, o, ["ar", "en", "why"])) return;
    T.why(`${p}.why`, o.why, need);
    if (T.plain(`${p}.ar`, o.ar, { min: 3, max: 200 }) && !ARABIC.test(o.ar)) E.push(`${p}.ar: must be an Arabic (Egyptian) sentence`);
    T.sentence(`${p}.en`, o.en, 200);
  });
  bidiCheck(L, E);
  return { ok: E.length === 0, errors: E };
}

// ---------- grammar unit (also used for tests / exams) ----------
const GRAMMAR_KEYS = ["id", "t", "lvl", "en", "ar", "hook", "rule", "ex", "items"];

export function validateGrammar(U, trackIds = TRACK_IDS, { why: need = true } = {}) {
  const T = ctx(), E = T.errs;
  if (!T.obj("unit", U, GRAMMAR_KEYS)) return { ok: false, errors: E };
  if (typeof U.id !== "string" || !grammarIdRe.test(U.id)) E.push(`id: must look like "g-p-<slug>", e.g. "g-p-mixed-cond" or "g-p-test-b1-1" (lowercase letters, digits, dashes)`);
  else if (BUILTIN_GRAMMAR_IDS.includes(U.id)) E.push(`id: "${U.id}" is a built-in unit id`);
  if (!trackIds.includes(U.t)) E.push(`t: must be an existing track id: ${trackIds.join(", ")} (${NEW_TRACK_HINT})`);
  if (!LEVELS.includes(U.lvl)) E.push(`lvl: required CEFR level, one of ${LEVELS.join(", ")}`);
  T.plain("en", U.en, { max: 100 });
  T.plain("ar", U.ar, { min: 3, max: 120 });
  T.rich("hook", U.hook, { max: 600 });
  if (T.rich("rule", U.rule, { max: 8000 }) && need) T.layout("rule", U.rule);
  if (T.arr("ex", U.ex, { min: 1, max: 6, optional: true })) U.ex.forEach((s, i) => T.sentence(`ex[${i}]`, s, 160));
  if (T.arr("items", U.items, { min: 6, max: 60 })) {
    const seen = new Set();
    U.items.forEach((it, i) => {
      const p = `items[${i}]`;
      if (!Array.isArray(it) || it.length < 3 || it.length > 4) { E.push(`${p}: must be ["sentence with {answer}", ["wrong", "wrong", "wrong"], "Arabic meaning", "why this answer is right (Arabic)"]`); return; }
      let ans = null;
      T.sentence(`${p}[0]`, it[0], 200);
      if (typeof it[0] === "string") {
        const m = /^([^{}]*)\{([^{}]+)\}([^{}]*)$/.exec(it[0] || "");
        if (!m) E.push(`${p}[0]: must contain exactly one {answer} in curly braces, e.g. "She {has lived} here since 2019."`);
        else {
          ans = m[2];
          if (ans !== ans.trim() || !ans.trim()) E.push(`${p}[0]: no spaces just inside the braces: {has lived}, not { has lived }`);
          if (it[0].includes("___")) E.push(`${p}[0]: use {answer}, not ___`);
          if (seen.has(it[0])) E.push(`${p}[0]: duplicate item`);
          seen.add(it[0]);
        }
      }
      if (T.arr(`${p}[1]`, it[1], { min: 3, max: 5 })) {
        it[1].forEach((w, k) => { if (T.plain(`${p}[1][${k}]`, w, { max: 60 }) && /[{}]/.test(w)) E.push(`${p}[1][${k}]: no braces in wrong options`); });
        if (new Set(it[1]).size !== it[1].length) E.push(`${p}[1]: wrong options must differ from each other`);
        if (ans !== null && it[1].includes(ans)) E.push(`${p}[1]: a wrong option equals the answer "${ans}"`);
      }
      T.plain(`${p}[2]`, it[2], { max: 200 });
      T.why(`${p}[3]`, it[3], need);
    });
  }
  bidiCheck(U, E);
  return { ok: E.length === 0, errors: E };
}

/** Metadata columns derived from the data object (single source of truth = the object itself). */
export function metaOf(kind, o) {
  return kind === "lesson"
    ? { kind, track: o.id.split("-")[0], title: o.ar, level: o.lvl, minutes: o.min }
    : { kind, track: o.t, title: o.ar, level: o.lvl, minutes: null };
}

export function sizeError(o) {
  const n = JSON.stringify(o).length;
  return n > MAX_JSON ? `content too large (${n} bytes > ${MAX_JSON})` : null;
}

// ---------- authoring guide (MCP: get_authoring_guide) ----------
// Built-in examples converted to the upload format: upload id, required lvl, Arabic for each order sentence.
const ORDER_AR = { "I will never give up": "عمري ما هستسلم", "She found out the truth": "هي عرفت الحقيقة", "He turned out to be a hero": "طلع في الآخر بطل" };
export function exampleLesson() {
  const L = JSON.parse(JSON.stringify(EXAMPLE_LESSON));
  const out = { id: "hp-p01", ar: L.ar, lvl: "A2", ...L };
  out.id = "hp-p01"; out.lvl = LEVELS.includes(L.lvl) ? L.lvl : LEVELS.includes(L.level) ? L.level : "A2";
  delete out.level;   // built-in files keep a legacy "level" next to lvl; uploads use lvl only
  out.order = (L.order || []).map(o => typeof o === "string" ? { en: o, ar: ORDER_AR[o] || "" } : o);
  return out;
}
export function exampleGrammar() { const g = { ...JSON.parse(JSON.stringify(EXAMPLE_GRAMMAR)), id: "g-p-phrasal-2" }; delete g.level; return g; }
export function authoringGuide(origin, extraTracks = []) {
  const allTracks = [...TRACKS_INFO, ...extraTracks];
  return `# FluentVibes — authoring guide (read fully before writing)

FluentVibes teaches English to Egyptian Arabic speakers (level A2 → B1, some B2) through stories in themes they love.
You write NEW lessons and grammar units; the server validates them against the exact shape the app's engine runs,
publishes them right away (a draft only when the owner asks for one), and tells you the final status and track. Uploaded content is on the paid "pro" plan by default.

${QUICK_START}
## Workflow (details)
Read the rules in resource fluentvibes://content-rules (or prompt content_management_rules) too: they are the same for every AI.
1. Call list_tracks (themes) and list_content (what already exists). For a NEW subject also call check_content_similarity and tell the owner about any overlap (a warning, never a reason to merge or skip).
2. A new independent subject gets its OWN track: call create_track first. Never put a new subject into an existing track unless the owner explicitly asks.
   NO create_track in your tool list? Your app is showing an old copy of the tools. New tracks still work: put new_track inside the lesson/unit you upload, e.g.
   {"new_track": {"id": "pv", "name": "Phrasal Verbs", "desc": "وصف قصير بالعامية"}, "id": "pv-p01", ...} (grammar unit: "t": "pv"). The server creates the track and uploads into it
   in one call. So never tell the owner that a new track is impossible or that they must pick an existing one. (id: 2-12 lowercase letters/digits, no dash.)
3. Write the object exactly as specified below. Prefer one upsert per lesson/unit.
4. Call upsert_lesson / upsert_grammar_unit. If it returns errors, fix every listed path and call again with the full object.
5. New items are PUBLISHED by default. Pass publish:false only when the owner explicitly asked for a draft. The answer says the real status and track (read back from the database): report exactly that, and do not say it is live before ok:true.
   Drafts only show to someone whose browser has the admin key: open the preview once with &key=<admin key> appended; it is remembered on that browser.
6. Re-uploading the same id replaces the content and keeps its current status/tier unless you pass publish / tier. Changing the track of existing content is only done with move_content, when the owner asks.

## House style (mandatory)
- Explanations, meanings, titles, hints: Egyptian colloquial Arabic (عامية مصرية), friendly, clear. English stays English inside the Arabic.
- EVERY question carries its own explanation ("why"), shown to the learner after a right AND a wrong answer. The upload is refused without it.
  Write for a learner who guessed: (1) the reason this answer is right: the rule, or the word in the sentence that decides it; (2) why the most tempting wrong choice fails.
  Good: "كلمة yesterday وقت خلص، فبنستخدم ماضي بسيط: went. أما have gone فمابتجيش مع وقت محدد." Bad: "عشان دي الإجابة الصح." or only the translation.
  Vocabulary: what the word means + the clue in the sentence that calls for it. Order / translate: the word order or structure that is different from Arabic. Opinion quiz (-1): what each choice says about the learner, or what to take from it.
- Explanations of rules (rule, note.html, skill.html, clips) do NOT have to be short: explain fully, step by step, with examples and the common mistakes. But no filler: every line must teach something, nothing said twice, no praise or introductions.
- LAYOUT (refused when it is a wall of text): never pile sentences one after another on the same line. One idea per <p> (1–2 sentences), a bold mini-heading (<p><b>…</b></p>) for each part,
  parallel points as <ul><li>, formulas in <div class="formula"> with <br> between lines, a wrong/right pair as two <p> lines with ❌ and ✅. Copy the layout of "rule" in the real grammar example below.
- Stories and example sentences: ORIGINAL text written by you. Never copy or closely paraphrase copyrighted text (books, scripts, lyrics).
  Fan themes (Hogwarts characters, Shark-Tank-style pitches) are allowed, but no real living people (no real investors/celebrities) — invent names.
- Level: every item needs lvl = its CEFR level (${LEVELS.join(" / ")}); learners get content by level after a placement test, so set it honestly.
  Default A2 → B1 (short sentences, common words); A1 or B2 only when asked.
- NO emoji anywhere. The UI uses icons. In rich-HTML fields only the markers ❌ ✅ ⚠️ 💡 are allowed (they become icons).
- Plain-text fields: no HTML. Rich-HTML fields (listed below): only <b> <i> <em> <strong> <br> <p> <span> <div> <ul> <ol> <li> <small> <code>,
  attributes only class="en" (English inside Arabic) or class="formula" (on a <div> holding the rule formula).
- English sentences: single spaces, normal punctuation, curly or straight apostrophes are both fine.
- Arabic + English on one line (the SERVER normalizes every string before storing it and lists the changes in "text_normalized":
  it removes <bdi>/dir/lang/style and invisible direction marks, turns ٠-٩ into 0-9, turns Latin ? , ; after an Arabic word into ؟ ، ؛ and fixes spacing;
  it REJECTS English-word + الـ + English-word, which no machine can reorder; the app isolates English runs itself, so NEVER add <bdi>, dir= or
  invisible direction marks; stored content is normalized again whenever it is served): an Arabic sentence takes Arabic punctuation ، ؛ ؟ (an English sentence or quote keeps its own);
  keep a multi-word English term whole in English order ("عن الـSystem Architecture", never "عن Architecture الـSystem");
  do not end an Arabic clause on an English word followed by . or : (reword so an Arabic word comes last: "الحرف up معناه لفوق.", not "up: لفوق");
  put an Arabic word between two separate English names; digits are 0-9 (no ٠-٩).

## Tracks (themes)
${allTracks.map(t => `- ${t.id}: ${t.name} — ${t.desc}${t.explicit ? " [EXPLICIT +18]" : ""}${t.casestudy ? " [CASE STUDY: real company]" : ""}`).join("\n")}

Case-study tracks (${TRACKS_INFO.filter(t => t.casestudy).map(t => t.id).join(", ") || "none"}) are the one exception to "no real people": they teach from a real company's documented history.
Tell only well-documented facts (with the year), never invent dialogue, thoughts or quotes for real people (living or dead), quote at most one short famous line
(slogan or tagline, under 12 words), and never reproduce ad scripts, speeches, lyrics or book passages. Invented scenes may use only fictional characters,
e.g. a learner-like founder applying the lesson to their own project. Use company and product names as plain text: no logos.

Explicit (+18) tracks (${TRACKS_INFO.filter(t => t.explicit).map(t => t.id).join(", ") || "none"}): the learner opted in and confirmed their age, so teach the language as it is really used,
uncensored: swear words, sexual and crude slang, insults, and slurs spelled out in full (never f*ck). Explain how strong each word is, who can say it,
and where it would get you in trouble; slurs are taught so the learner recognises them and knows not to use them. All other tracks stay clean.

## A) Lesson  (tool: upsert_lesson)
id: "<track>-p<n or slug>" e.g. "hp-p01", "st-p-pricing" (lowercase). The track prefix decides where it appears.
Fields (unknown fields are rejected):
- ar (plain, required): Arabic title, may contain English words. 3–120 chars.
- min (int 3–30, required): minutes. lvl (required): CEFR level, one of ${LEVELS.join(", ")}.
- intro (rich, optional, ≤800): what the learner will get, shown above the story. Two or three short sentences; the app puts each on its own line.
- words (required, 4–14): [english, arabic meaning, example sentence (optional)]. english unique, ≤40 chars.
- story (required): {title: English title, text: 300–4000 chars English story}. Paragraphs separated by a blank line.
  Tappable lesson words: [word] when the shown text equals words[i][0], or [shown form|word] when it differs
  (e.g. [gave up|give up], [clues|clue]). The part after | must equal a words[i][0] exactly (case-insensitive).
  No other [ ] | characters in the text. Link at least 3 and most of the lesson words.
- gloss (optional, 1–40): [["english", "arabic meaning"]] — every OTHER word or phrase in the story a learner at this level may
  not know: anything above A2, every phrasal verb (get over, figure out, show off… — known verb + known particle is still a NEW
  word), idioms and slang. Link each one in the story like a lesson word ([shown] or [shown form|gloss word]); the learner taps it
  and sees the meaning. Gloss words are not practised in the exercises. Harder words are welcome, as long as they are glossed.
- clips (optional, 1–8): [{"yt": "11-char YouTube id of the OFFICIAL upload", "start": seconds, "end": seconds (≤90 s after start),
  "title": "plain Arabic", "html": "rich Arabic ≤3000: what happens, the angle/wordplay and why it lands — in our words, never
  the lyrics or lines written out", "terms": [["english word or short phrase", "arabic"]] (optional, ≤10)}]. Played inside the
  lesson right after the story, so the learner hears the real moment.
- note (optional): {title: plain Arabic, html: rich Arabic explanation of the grammar idea, ex: [1–5 English example sentences]}.
- gaps (required, 3–10): ["sentence with ___ (exactly three underscores, once)", "answer", "why (rich Arabic, REQUIRED)"]. All answers of the lesson are offered as the choices for every gap, so use at least 2 different answers.
- quiz (required, 2–8): ["question", ["option", ... 2–5], correctIndex (0-based) or -1 for an opinion question, "why (rich Arabic, REQUIRED, also for opinion questions)"].
- order (optional, 1–6): [{"en": "English sentence, 3–14 words", "ar": "its Egyptian Arabic translation", "why": "why the words go in this order (REQUIRED)"}]. The learner sees the Arabic and rebuilds the English (split on spaces). A bare string is rejected.
- shadow (optional, 1–6): short English sentences to repeat aloud.
- mission (optional): ["open English speaking/writing task", "Arabic hint"].
- skill (recommended): {name: plain Arabic skill name ≤40 (e.g. "تحليل الشخصية", "حسّ البيزنس", "الإقناع"), title: plain Arabic ≤100, html: rich Arabic ≤4000 — the real-life skill the story teaches beyond English, 2–4 short paragraphs or a short list, practical and fun, key English terms in <span class="en">, terms (optional, 2–5): [["English term", "Arabic meaning"]]}.
  The learner must feel they learned something useful AND English. Explain any show/book context in one line; never assume the learner knows it.
- translate (recommended, 1–4): [{"ar": "Egyptian Arabic sentence", "en": "natural English reference translation", "why": "the structure or word choice that matters (REQUIRED)"}]. The learner types the English; an AI checks it (any correct wording is accepted) and gives a short correction. Reuse the lesson words and grammar.
- drill (optional): id of a grammar unit to practise inside the lesson (built-in: ${BUILTIN_GRAMMAR_IDS.join(", ")}; or an uploaded "g-p-..." unit that exists).
Lesson steps shown to the learner: story → skill → note → words → matching → gaps → quiz → grammar drill → order → translate → shadow → mission (AI feedback) → done.

## B) Grammar unit  (tool: upsert_grammar_unit) — also used for TESTS / EXAMS
id: "g-p-<slug>" e.g. "g-p-mixed-cond". Fields:
- t: track id (theme + icon). lvl (required): CEFR level, one of ${LEVELS.join(", ")}.
- en (plain): English name of the rule. ar (plain): Arabic title.
- hook (rich): 1–2 Arabic sentences why it matters. rule (rich, ≤8000): the full explanation, laid out: formula box, then when to use it, how to build it, how it differs from the look-alike, and the common mistakes, with examples.
- ex (optional, 1–6): English example sentences.
- items (6–60, aim for 12–20): ["English sentence with the tested part in {curly braces} exactly once", ["3–5 wrong options"], "Arabic meaning of the full sentence", "why (rich Arabic, REQUIRED): why the braces hold this and not the wrong options"].
  The engine turns EVERY item into 7 question formats (multiple choice, true/false, spot the mistake, type it, reorder, listen, translate),
  so: each wrong option must make a wrong sentence when it replaces the braces; keep the braced part short (1–4 words); use "—" as the
  answer or an option to mean "no word here" (zero article).
- A test/exam = a grammar unit whose items mix several rules (ar like "اختبار B1: الأزمنة"), played the same way.

## Real example — lesson (built-in "hp-01" in the current upload format; id like "hp-p01")
${JSON.stringify(exampleLesson(), null, 1)}

## Real example — grammar unit (built-in "g-phr"; id like "g-p-phrasal-2")
${JSON.stringify(exampleGrammar(), null, 1)}

Preview URLs: ${origin}/lesson.html?id=<id>&preview=1 and ${origin}/grammar.html?u=<id>&preview=1
`;
}
