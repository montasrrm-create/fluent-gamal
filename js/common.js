// ===== shared state, XP, streak, TTS, speech recognition =====
const KEY = "fluent_v1";
const S = Object.assign(
  {xp:0, done:{}, streak:{last:null,count:0}, daily:{date:null,xp:0}, srs:{}, missions:{}, goal:50},
  JSON.parse(localStorage.getItem(KEY) || "{}")
);
S.mist = S.mist || {}; S.cel = S.cel || {};
function saveS(){ localStorage.setItem(KEY, JSON.stringify(S)); S_DIRTY = true; }
let S_DIRTY = false;   // js/cloud.js syncs to the account (batched) when the user is signed in
// S.profile = {interests:[track ids], level:"A2", onb:1 (onboarding finished), at:ms (last edit, wins on merge)}
// S.cur     = {k:"l"|"g", id, step, at}  where "كمّل" resumes (lesson step or grammar unit)
// S.mist    = {key: {t, q, opts, a, ..., ok, at} | {gone:1, at}}  wrong answers re-asked in review (gone = cleared)
// S.cel     = {milestoneKey: date} celebrations already earned (the not-yet-shown queue is device-local: fluent_celq)

/** Merge two progress objects (local guest progress + account copy) without losing anything. Pure function.
 *  Keep in sync with server/modules/progress/merge.ts (the server applies the same merge on every save). */
function mergeState(a, b){
  if (!b) return a; if (!a) return b;
  const m = Object.assign({}, b, {goal: a.goal || b.goal, sound: a.sound !== undefined ? a.sound : b.sound, speed: a.speed || b.speed});
  m.xp = Math.max(a.xp||0, b.xp||0);
  m.done = Object.assign({}, a.done, b.done);
  m.missions = Object.assign({}, b.missions);
  for (const k in (a.missions||{})) if ((a.missions[k]||"").length > (m.missions[k]||"").length) m.missions[k] = a.missions[k];
  m.srs = Object.assign({}, b.srs);
  for (const k in (a.srs||{})){ const x = a.srs[k], y = m.srs[k];
    if (!y || (x.at && y.at ? x.at > y.at : x.box > y.box || (x.box === y.box && x.due > y.due))) m.srs[k] = x; }
  m.gram = Object.assign({}, b.gram);
  for (const u in (a.gram||{})){ const x = a.gram[u], y = m.gram[u];
    if (!y){ m.gram[u] = x; continue; }
    const bx = Object.assign({}, y.b); for (const i in x.b) bx[i] = Math.max(x.b[i], bx[i]||0);
    m.gram[u] = {b: bx, rounds: Math.max(x.rounds||0, y.rounds||0), best: Math.max(x.best||0, y.best||0)}; }
  const sa = a.streak||{}, sb = b.streak||{};
  m.streak = (sa.last||"") > (sb.last||"") ? sa : (sb.last||"") > (sa.last||"") ? sb : {last: sa.last||sb.last||null, count: Math.max(sa.count||0, sb.count||0)};
  const da = a.daily||{}, dbb = b.daily||{};
  m.daily = da.date === dbb.date ? {date: da.date, xp: Math.max(da.xp||0, dbb.xp||0)} : ((da.date||"") > (dbb.date||"") ? da : dbb);
  const later = (x, y)=>!x ? y : !y ? x : (x.at||0) >= (y.at||0) ? x : y;
  m.profile = later(a.profile, b.profile);
  m.cur = later(a.cur, b.cur);
  m.mist = Object.assign({}, b.mist);
  for (const k in (a.mist||{})) m.mist[k] = later(a.mist[k], m.mist[k]);
  m.cel = Object.assign({}, b.cel, a.cel);
  ["lvlSeen","ptsSeen"].forEach(k=>{ if (a[k] != null || b[k] != null) m[k] = Math.max(a[k]||0, b[k]||0); });
  if (a.goalHit || b.goalHit) m.goalHit = (a.goalHit||"") > (b.goalHit||"") ? a.goalHit : b.goalHit;
  delete m.celQ;
  return m;
}
// ===== icons (Lucide) + text helpers: no emoji anywhere in the UI =====
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D\u20E3]/gu;
/** inline SVG icon. cls: extra classes ("fill" = filled shape, e.g. stars) */
function ic(name, cls = ""){
  const p = (typeof ICONS !== "undefined" && ICONS[name]) || "";
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
/** content HTML from the data files: meaningful markers → icons, every other emoji removed, English runs isolated */
function rich(html){
  return bidiHTML(bidiLines(String(html || ""))
    .replace(/❌️?/g, ic("circle-x","t-bad")).replace(/✅️?|✔️?/g, ic("circle-check","t-ok"))
    .replace(/⚠️?/g, ic("triangle-alert","t-warn")).replace(/💡/g, ic("lightbulb","t-warn"))
    .replace(EMOJI, "").replace(/ {2,}/g, " ")
    .replace(/[٠-٩]/g, d=>String(d.charCodeAt(0) - 0x660)));   // one numeral system in the UI: Latin digits
}

/** Arabic explanations are read line by line: a sentence that ends inside a paragraph starts the next one on its own line, whatever
 *  the author (or an AI) wrote. Only between sentences, never inside bold/English spans or a formula box. */
function tidy(html){
  const tk = String(html || "").match(/<[^>]*>|[^<]+/g) || [], INLINE = /^(b|strong|i|em|u|small|span|code|s|bdi)$/, AR = /[\u0600-\u06FF]/;
  let depth = 0, box = 0, line = "", out = "";                 // line = the visible text of this line so far
  tk.forEach((t, i)=>{
    if (t[0] === "<"){
      const m = /^<(\/?)([a-z0-9]+)/i.exec(t), tag = m ? m[2].toLowerCase() : "";
      if (tag === "div") box = m[1] ? 0 : /class="formula"/.test(t) ? 1 : box;
      if (tag === "span" && /class="ln"/.test(t)) line = "";
      if (INLINE.test(tag)) depth = Math.max(0, depth + (m[1] ? -1 : 1)); else line = "";
      out += t; return;
    }
    if (depth || box){ line += t; out += t; return; }
    // what is left of this line: a block tag ends it, so nothing is added before </p>, <br>, <li>…
    const tail = tk.slice(i + 1).join("").split(/<\/?(?:p|br|div|ul|ol|li)\b/i)[0].replace(/<[^>]*>/g, "");
    let from = 0;
    for (const m of t.matchAll(/([.؟!]["»”)]?)[ \n]+/g)){
      const end = m.index + m[0].length, said = (line + t.slice(from, m.index)).trim(), rest = (t.slice(end) + tail).trim();
      const word = said.split(/\s+/).pop().replace(/^[«("“]+/, "");
      if (!rest || !AR.test(said) || !AR.test(rest) || /\.$/.test(said)) continue;          // English text and "..." stay as they are
      if (m[1][0] === "." && word.length < 2) continue;                                     // "د. أحمد"
      out += t.slice(from, m.index) + m[1] + '<span class="ln"></span>'; from = end; line = "";
    }
    // an English example that closes an Arabic line ("...خلصت: We sold 4,000 units.") starts on its own line
    const ex = /^([^]*[\u0600-\u06FF][^]*?):[ \n]+([^\u0600-\u06FF]+)$/.exec(t.slice(from));
    if (ex && !AR.test(tail) && (ex[2] + tail).trim().split(/\s+/).length >= 3 && /^[A-Z"“]/.test(ex[2] + tail)){ out += ex[1] + ':<span class="ln"></span>' + ex[2]; line = ex[2]; return; }
    line += t.slice(from); out += t.slice(from);
  });
  return out;
}
const prose = html=>rich(tidy(html));

// ===== "why is this the answer": shown after every question, right or wrong =====
const whyHTML = html=>html ? `<div class="why">${ic("lightbulb")}<div><b class="why-h">ليه؟</b>${prose(html)}</div></div>` : "";
/** put the explanation at the end of a question card (once) and bring it into view */
function addWhy(card, html){
  if (!html || card.querySelector(".why")) return;
  card.insertAdjacentHTML("beforeend", whyHTML(html));
  const w = card.querySelector(".why"); setTimeout(()=>w.scrollIntoView({behavior:"smooth", block:"nearest"}), 100);
}
/** gap: the author's explanation; older uploads without one get the meaning of the answer from the lesson's own words */
function gapWhy(L, i){
  const g = L.gaps[i]; if (g[2]) return g[2];
  const a = g[1].toLowerCase(), form = [...String(L.story && L.story.text || "").matchAll(/\[([^\]|]+)\|([^\]]+)\]/g)].find(m=>m[1].toLowerCase() === a);
  const k = form ? form[2].toLowerCase() : a, w = [...(L.words || []), ...(L.gloss || [])].find(x=>x[0].toLowerCase() === k);
  return w ? `<b>${esc(g[1])}</b>${k !== a ? ` من <b>${esc(w[0])}</b>` : ""} = ${esc(w[1])}، وده المعنى اللي الجملة محتاجاه.` : "";
}
/** explanation of a saved mistake: stored with it, or (older mistakes) looked up in the built-in content by its key */
function whyOf(key, m){
  if (m.why) return m.why;
  const [k, id, a, b] = key.split(":");
  if (k === "G"){ const u = typeof GRAMMAR !== "undefined" && GRAMMAR.find(x=>x.id === id), it = u && u.items[+a]; return it && it[3] || ""; }
  const L = k === "L" && typeof lessonById === "function" && lessonById(id); if (!L) return "";
  const o = {o: L.order, t: L.translate}[a];
  return a === "g" ? (L.gaps && L.gaps[+b] ? gapWhy(L, +b) : "") : a === "q" ? (L.quiz && L.quiz[+b] || [])[3] || "" : o && o[+b] && o[+b].why || "";
}

/** A formula box holds several lines ("should have + V3 = كان المفروض" / "ever / never → have + V3"). The direction of each line comes from
 *  what it says, never from the box: a line with Arabic reads right to left (an arrow → points the way the line reads, so it becomes ←),
 *  a purely English line reads left to right. Lines are separated by <br>; each becomes <span class="fl" dir=…>. */
function bidiLines(html){
  return html.replace(/(<div class="formula">)([\s\S]*?)(<\/div>)/g, (all, open, body, close)=>{
    if (/<div|class="fl"/.test(body)) return all;
    return open + body.split(/<br\s*\/?>/i).map(line=>{
      if (!line.replace(/<[^>]*>|&[a-z]+;|\s/g, "")) return line;
      const rtl = /[\u0600-\u06FF]/.test(line.replace(/<[^>]*>/g, ""));
      return `<span class="fl" dir="${rtl ? "rtl" : "ltr"}">${rtl ? line.replace(/→/g, "←") : line}</span>`;
    }).join("") + close;
  });
}

// ===== mixed Arabic + English: the "other" script is isolated, one <bdi> per RUN, so bidi never reorders it =====
// In a right-to-left box every English run is isolated; in a left-to-right box (.en, .formula, options…) every Arabic run.
// Why one per run: separate isolates side by side are laid out in the box's direction, so isolating word by word
// (or tag by tag) shows "find out" as "out find". An English run = English words plus the neutral characters between
// them (spaces , . / : ; ! ? + = → · – " …), ACROSS inline formatting (<b>, <i>, <span class="en">…) and entities (&amp;).
// When a run crosses a tag boundary, the tags are closed before the <bdi> and reopened inside it, so the isolate stays
// one piece and the HTML stays well nested. Brackets/quotes that open outside the run stay outside (mirroring).
// Idempotent: an existing <bdi>/<code>/<kbd>/<svg> is an atom that is never wrapped again.
// Used by rich() for data HTML (right-to-left), and by the page-wide observer below, which applies it to ANY element
// on screen in the direction that element really has, whatever code (or static HTML) put the text there.
// Private-use characters stand for markup while runs are found: U+E003 an atom, U+E010-E015 entities, U+E100+ one per tag.
const BIDI_INLINE = /^<(\/?)(b|strong|i|em|u|small|span|mark|sup|sub|a|abbr|q|s)\b[^>]*>$/i;
const BIDI_ENT = {"&amp;":"\uE010", "&lt;":"\uE011", "&gt;":"\uE012", "&nbsp;":"\uE015"};
const BIDI_ENT_BACK = Object.fromEntries(Object.entries(BIDI_ENT).map(([k, v])=>[v, k]));
const BIDI_T = "\\uE100-\\uF8FF";                                            // tag markers
const BIDI_W0 = "A-Za-z0-9$\\u00C0-\\u024F\\uE003";                         // an English word starts with these
const BIDI_W = BIDI_W0 + "'’%#@_\\-\\uE010-\\uE012" + BIDI_T;                // …and continues with these
const BIDI_SEP = " \\uE015,.\\/!?:;…()\\[\\]+=*|·•–—→÷×−<>\"“”‘\\-" + BIDI_T;    // between words of the same run
const BIDI_AR = "\\u0621-\\u064A\\u066E-\\u06D3\\u06FA-\\u06FF";             // Arabic letters
const BIDI_RUN = new RegExp(`[${BIDI_T}]*["“]?-?[${BIDI_W0}][${BIDI_W}]*(?:[${BIDI_SEP}]+(?:[${BIDI_W0}][${BIDI_W}]*|\\[[${BIDI_AR} ]{1,40}\\]))*((?: ?…[.!?]*|[.!?…:;,]+)["”]?(?![A-Za-z0-9])|["”](?![A-Za-z0-9]))?`, "g");
const BIDI_AW = BIDI_AR + "\\u0640\\u064B-\\u065F\\u0670\\u0660-\\u06690-9" + BIDI_T;
const BIDI_ASEP = " \\uE015،؛؟«»,.:!()\\-–—/" + BIDI_T;
const BIDI_ARUN = new RegExp(`[${BIDI_T}]*«?[${BIDI_AR}][${BIDI_AW}]*(?:[${BIDI_ASEP}0-9]*[${BIDI_ASEP}][${BIDI_ASEP}0-9]*[${BIDI_AR}][${BIDI_AW}]*)*([؟!.…»]+)?`, "g");
const BIDI_HAS_AR = /[\u0600-\u06FF]/;
const BIDI_NEEDS_RTL = /[A-Za-z]|\d[.!?:;,](?![\d.])|\d%?\s*[÷×=+<>*−–\/:-]\s*\d/;                  // text that needs isolating in an RTL box: English, or a number that ends a clause ("50.")
const bidiIsTag = c=>c >= "\uE100" && c <= "\uF8FF";

/** cut out <bdi>/<code>/<kbd>/<svg> elements (nesting-aware) so they are never wrapped twice */
function bidiAtoms(html, atoms){
  let out = "", i = 0;
  const open = /<(bdi|code|kbd|svg)\b[^>]*>|<(span) class="en" dir="ltr">/gi;
  for (let m; (m = open.exec(html)); ){
    const name = (m[1] || m[2]).toLowerCase(), re = new RegExp(`<(/?)${name}\\b[^>]*>`, "gi");
    re.lastIndex = m.index; let depth = 0, end = -1;
    for (let t; (t = re.exec(html)); ){ depth += t[1] ? -1 : 1; if (!depth){ end = re.lastIndex; break; } }
    if (end < 0) break;                                    // unclosed: leave the rest as it is
    out += html.slice(i, m.index) + "\uE003"; atoms.push(html.slice(m.index, end));
    i = open.lastIndex = end;
  }
  return out + html.slice(i);
}
/** dir: the direction of the box the HTML is shown in ("rtl" default: isolate English; "ltr": isolate Arabic) */
function bidiHTML(html, dir = "rtl"){
  html = String(html ?? "");
  // an English box (<span class="en">) that holds Arabic is a left-to-right region of its own: its Arabic is isolated there, and the
  // whole box is left alone by the surrounding right-to-left pass ("bars (سطور) / bars (سجن)" stays in order)
  if (dir !== "ltr") html = html.replace(/<span class="en">((?:(?!<\/span>)[\s\S])*[\u0600-\u06FF](?:(?!<\/span>)[\s\S])*)<\/span>/g, (all, inner)=>`<span class="en" dir="ltr">${bidiHTML(inner, "ltr")}</span>`);
  const text = html.replace(/<[^>]*>/g, ""), ltr = dir === "ltr";
  if (ltr ? !BIDI_HAS_AR.test(text) : !BIDI_NEEDS_RTL.test(text)) return html;
  const atoms = [], T = [], stack = [];
  let s = bidiAtoms(html, atoms).replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&(?:amp|lt|gt|nbsp);/g, m=>BIDI_ENT[m])
    .replace(/<[^>]*>/g, t=>{
      const m = t.match(BIDI_INLINE);
      if (!m || T.length > 6000) return t;
      const k = T.length, tag = {html:t, close:!!m[1], name:m[2].toLowerCase(), mate:-1};
      T.push(tag);
      if (!tag.close) stack.push(k);
      else for (let j = stack.length - 1; j >= 0; j--) if (T[stack[j]].name === tag.name){ tag.mate = stack[j]; T[stack[j]].mate = k; stack.length = j; break; }
      return String.fromCharCode(0xE100 + k);
    });
  // only the other script (an English-only text in an RTL box, or Arabic-only in an LTR box): one isolate per block
  // (an English <bdi> already in the text counts as English: Arabic next to it is isolated on its own, never together with it)
  const mixed = ltr ? /[A-Za-z]/.test(s.replace(/\uE003/g, "")) || (/\uE003/.test(s) && atoms.some(a=>/[A-Za-z]/.test(a.replace(/<[^>]*>/g, "")))) : BIDI_HAS_AR.test(s);
  const has = ltr ? x=>BIDI_HAS_AR.test(x) : x=>BIDI_NEEDS_RTL.test(x) || (x.match(/\uE003/g) || []).length > 1;
  s = s.split(/(<[^>]*>)/).map(part=>part[0] === "<" || !has(part) ? part : !mixed ? bdiRun(part, T) : ltr ? bidiArRuns(part, T) : bidiRuns(part, T)).join("");
  let ai = 0;
  return s.replace(/[\uE003\uE010-\uE015\uE100-\uF8FF]/g, c=>c === "\uE003" ? atoms[ai++] : BIDI_ENT_BACK[c] || T[c.charCodeAt(0) - 0xE100].html);
}
/** a bracket that opens or closes outside the run splits it there (mirroring would put it on the wrong side) */
function bidiBracketCut(m, again, startRe, endRe){
  let d = 0, cut = -1;
  for (let i = 0; i < m.length && cut < 0; i++){ if (m[i] === "(" || m[i] === "[") d++; else if (m[i] === ")" || m[i] === "]"){ if (d) d--; else cut = i; } }
  if (cut < 0 && d){ for (let i = m.length - 1, e = 0; i >= 0; i--){ if (m[i] === ")" || m[i] === "]") e++; else if (m[i] === "(" || m[i] === "["){ if (e) e--; else { cut = i; break; } } } }
  if (cut < 0) return null;
  let j = cut + 1; while (j < m.length && !startRe.test(m[j])) j++;
  let k = cut;     while (k > 0 && !endRe.test(m[k - 1])) k--;
  return again(m.slice(0, k)) + m.slice(k, j) + again(m.slice(j));
}
function bidiRuns(text, T){
  return text.replace(BIDI_RUN, (m, tail)=>{
    const core = m.replace(/[\uE100-\uF8FF]/g, "");
    if (!/[A-Za-z]/.test(core) && (core.match(/\uE003/g) || []).length < 2)               // numbers only, or one atom (already isolated)
      return /[÷×=+<>*−–\/:]|\d-\d/.test(core) || (tail && /\d/.test(core)) ? bdiRun(m, T) : m;  // …but "150 ÷ 3 = 50", "4–6", "2026-11-03", "50." are expressions: one isolate
    return bidiBracketCut(m, x=>bidiRuns(x, T), /[A-Za-z0-9$"\uE003]/, /[A-Za-z0-9$'’%\uE003\uE010-\uE012.!?…"]/) ?? enRun(m, tail, T);
  });
}
function bidiArRuns(text, T){
  return text.replace(BIDI_ARUN, m=>{
    if ((m.match(/«/g) || []).length !== (m.match(/»/g) || []).length && m[0] === "«") return "«" + bidiArRuns(m.slice(1), T);
    return bidiBracketCut(m, x=>bidiArRuns(x, T), new RegExp(`[${BIDI_AR}«]`), new RegExp(`[${BIDI_AR}\\u064B-\\u065F؟!.»]`)) ?? bdiRun(m, T);
  });
}
/** an English run keeps the punctuation that ends it (. : ! ? …) inside its isolate */
function enRun(m, tail, T){
  const cnt = re=>(m.match(re) || []).length;
  if (cnt(/"/g) % 2 || cnt(/“/g) !== cnt(/”/g)){               // a quote that opened/closes outside the run stays outside
    if (/^["“]/.test(m)) return m[0] + enRun(m.slice(1), tail, T);
    if (/["”]$/.test(m)) return enRun(m.slice(0, -1), tail && tail.slice(0, -1), T) + m.slice(-1);
  }
  if (!tail) return bdiRun(m, T);
  // the punctuation that ends an English word stays WITH the word (inside its isolate): outside it, an RTL line would put the dot
  // or colon on the left of the word (".punch", ":Pitch"). Arabic punctuation (، ؛ ؟) is never part of the run, it stays with the Arabic.
  return bdiRun(m, T);
}
/** wrap one run in <bdi>, keeping the HTML well nested */
function bdiRun(m, T){
  const c = m.split(""), n = c.length, tag = x=>T[x.charCodeAt(0) - 0xE100];
  const inRun = new Array(n).fill(false), st = [];             // which tags have their partner inside this run
  c.forEach((x, i)=>{ if (!bidiIsTag(x)) return; if (!tag(x).close) st.push(i); else for (let j = st.length - 1; j >= 0; j--) if (tag(c[st[j]]).name === tag(x).name){ inRun[i] = inRun[st[j]] = true; st.length = j; break; } });
  let a = 0, b = n;
  while (a < b && (bidiIsTag(c[a]) && !inRun[a] || /[\s\uE015]/.test(c[a]))) a++;
  while (b > a && (bidiIsTag(c[b - 1]) && !inRun[b - 1] || /[\s\uE015]/.test(c[b - 1]))) b--;
  if (a >= b) return m;
  const lone = [];
  for (let i = a; i < b; i++) if (bidiIsTag(c[i]) && !inRun[i]) lone.push(c[i]);
  const outer = lone.filter(x=>tag(x).close), inner = lone.filter(x=>!tag(x).close);
  const opener = x=>{ const t = tag(x); return t.mate >= 0 ? String.fromCharCode(0xE100 + t.mate) : `<${t.name}>`; };
  return c.slice(0, a).join("")
    + outer.join("") + "<bdi>" + outer.slice().reverse().map(opener).join("")
    + c.slice(a, b).join("")
    + inner.slice().reverse().map(x=>`</${tag(x).name}>`).join("") + "</bdi>" + inner.join("")
    + c.slice(b).join("");
}

// ===== safety net: the same isolation for EVERY text on screen, whatever code (or static HTML) put it there =====
// Watches the page; any "leaf" element (text + plain formatting only) that mixes scripts gets bidiHTML in the
// direction it really has (getComputedStyle): English isolated in RTL boxes, Arabic isolated in LTR boxes.
// It runs inside the MutationObserver microtask, so before the browser paints (no flicker).
// Skips form fields, code, svg, editable areas and anything marked data-nobidi.
// It only rewrites elements whose child elements carry no attributes (class "en" at most), so no listener or
// reference held by other code can be lost.
const BIDI_LEAF_TAGS = new Set(["B","STRONG","I","EM","U","SMALL","SPAN","MARK","SUP","SUB","BDI","BR","CODE","KBD","ABBR","Q","S"]);
const BIDI_SKIP = "script,style,textarea,input,select,option,pre,svg,code,[contenteditable],[data-nobidi]";
const PROSE = "p,li,dd,.hint,.muted,.ainote,.desc,.why div,.tip div,.note,.skill,.clip-text,.rule div";   // running text: one sentence per line (tidy)
function bidiPlainKids(el){
  for (const c of el.children){
    if (!BIDI_LEAF_TAGS.has(c.tagName)) return false;
    if (c.tagName === "BDI") continue;
    for (const a of c.attributes) if (!(a.name === "class" && /^(en|ln)$/.test(a.value) || a.name === "dir" || a.name === "lang")) return false;
    if (c.children.length && !bidiPlainKids(c)) return false;
  }
  return true;
}
function bidiFixEl(el){
  if (!el || el.nodeType !== 1 || !el.firstChild || el.tagName === "BDI") return;
  const t = el.textContent;
  if (!/[A-Za-z]/.test(t) && !BIDI_HAS_AR.test(t)) return;
  if (el.closest(BIDI_SKIP)) return;
  // an "English" box whose text actually starts in Arabic (e.g. a quiz prompt «"جملة عربي" =») reads right-to-left:
  // left-aligned LTR scrambled its quotes and "=". Decided by the first strong letter, so it follows the content.
  // …or that is mostly Arabic ("night / light / bite — كلهم بيتنطقوا «-ايت»"): a block follows its dominant script, never a class name.
  if (el.classList.contains("en")){
    const m = t.match(/[A-Za-z\u0600-\u06FF]/), nAr = (t.match(/[\u0621-\u064A]/g) || []).length, nEn = (t.match(/[A-Za-z]/g) || []).length;
    const block = getComputedStyle(el).display !== "inline";
    el.classList.toggle("ar-led", !!m && (!/[A-Za-z]/.test(m[0]) || (block && nAr >= 4 && nAr / (nAr + nEn) >= 0.3)));
  }
  if (!bidiPlainKids(el)) return;
  const dir = getComputedStyle(el).direction;
  if (dir !== "rtl" && dir !== "ltr") return;                  // detached / not rendered
  const h = el.innerHTML, n = bidiHTML(dir === "rtl" && t.length > 60 && el.matches(PROSE) ? tidy(h) : h, dir);
  if (n !== h) el.innerHTML = n;
}
function bidiScan(root){
  if (!root || root.nodeType !== 1) return;
  bidiFixEl(root);
  root.querySelectorAll("*").forEach(bidiFixEl);
}
if (typeof MutationObserver === "function" && typeof document !== "undefined"){
  const bidiObs = new MutationObserver(recs=>{
    const todo = new Set();
    for (const r of recs){
      if (r.type === "characterData") todo.add(r.target.parentElement);
      else { r.addedNodes.forEach(n=>todo.add(n.nodeType === 1 ? n : n.parentElement)); todo.add(r.target); }
    }
    todo.forEach(el=>{
      if (!el || el.nodeType !== 1 || !el.isConnected) return;
      bidiScan(el);
      for (let p = el.parentElement, i = 0; p && i < 3; p = p.parentElement, i++) bidiFixEl(p);   // text added inside a <b>
    });
  });
  const bidiStart = ()=>{ bidiScan(document.body); bidiObs.observe(document.body, {childList:true, subtree:true, characterData:true}); };
  if (document.body) bidiStart(); else document.addEventListener("DOMContentLoaded", bidiStart);
}
const arT = s => rich(esc(s));   // Arabic title with English bits isolated
const TRACK_IC = {hp:"wand-sparkles", st:"briefcase-business", br:"mic-vocal", ps:"brain", ai:"bot", cm:"messages-square", sl:"flame", mk:"target"};
// explicit tracks (+18 language): opt-in only, never part of the default interests
const isExplicit = t=>!!(t && t.explicit);
const adultBadge = t=>isExplicit(t) ? `<span class="lvbadge adult-badge">+18</span>` : "";
const trackIcon = (t, big)=>`<span class="tile-ic${big?" lg":""}" style="--tc:${t.color}">${ic(TRACK_IC[t.id] || (typeof ICONS !== "undefined" && ICONS[t.icon] ? t.icon : "book-open"))}</span>`;
const starsHTML = n=>`<span class="stars" aria-label="${n} من 3 نجوم">${[0,1,2].map(i=>ic("star", i<n ? "fill" : "")).join("")}</span>`;

function localDate(d = new Date()){
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function addDays(n){ return localDate(new Date(Date.now()+n*864e5)); }

const LEVELS = [
  [0,"مبتدئ"],[100,"تلميذ"],[300,"مجتهد"],[600,"نجم"],[1000,"محترف"],
  [1600,"بطل"],[2500,"أسطورة"],[4000,"Native-ish"]
];
function levelInfo(xp = S.xp){
  let i = 0; while (i+1 < LEVELS.length && xp >= LEVELS[i+1][0]) i++;
  const next = LEVELS[i+1];
  return {name:LEVELS[i][1], idx:i+1, next: next ? next[0] : null, base: LEVELS[i][0]};
}
function streakNow(){
  if (!S.streak.last) return 0;
  return (S.streak.last === localDate() || S.streak.last === addDays(-1)) ? S.streak.count : 0;
}
function dailyXP(){ return S.daily.date === localDate() ? S.daily.xp : 0; }

function addXP(n){
  const t = localDate();
  if (S.daily.date !== t) S.daily = {date:t, xp:0};
  S.daily.xp += n; S.xp += n;
  if (S.streak.last !== t){
    S.streak.count = S.streak.last === addDays(-1) ? S.streak.count + 1 : 1;
    S.streak.last = t;
  }
  saveS(); renderTop(true);
  document.dispatchEvent(new Event("practiced"));            // daily-reminder bookkeeping (cloud.js)
}

/** Browse-mode header (home, review hub, profile, topics). Focus pages (lesson, drill round, review session) build their own minimal bar. */
function renderTop(bump){
  if (document.body.classList.contains("focus")){ syncHeader(); return; }
  let el = document.getElementById("topbar");
  if (!el){
    el = document.createElement("header"); el.id = "topbar"; el.className = "topbar";
    document.body.prepend(el);
  }
  el.innerHTML = `<div class="in">
      <a class="brand" href="index.html" aria-label="FluentVibes — الرئيسية"><span class="logo"><img src="icons/fv-192.png" alt=""></span><span>FluentVibes</span></a>
      <div class="stats">
        <span class="stat" title="أيام ورا بعض" aria-label="${streakNow()} يوم ورا بعض">${ic("flame","t-reward")}<b>${streakNow()}</b></span>
        <span class="stat" id="xpPill" title="نقطك" aria-label="${S.xp} نقطة">${ic("star","t-reward fill")}<b>${S.xp}</b></span>
        <a class="me" id="meBtn" href="profile.html" aria-label="البروفايل والإعدادات" title="البروفايل">${meIcon()}</a>
      </div></div>`;
  if (bump){ const p = document.getElementById("xpPill"); p.classList.add("bump"); setTimeout(()=>p.classList.remove("bump"),250); }
  syncHeader();
}

/** Bottom tab bar (phones) / side rail (desktop) — the same 3 places on every browse page. */
function renderTabs(active){
  let el = document.getElementById("tabbar");
  if (!el){ el = document.createElement("nav"); el.id = "tabbar"; el.className = "tabbar"; el.setAttribute("aria-label","التنقل"); document.body.append(el); }
  document.body.classList.add("has-tabs");
  const due = srsDue().length + mistakesDue().length;
  const T = [["home","index.html","house","الرئيسية"],["review","review.html","layers","المراجعة"],["profile","profile.html","user","البروفايل"]];
  el.innerHTML = `<div class="in">${T.map(([k,h,i,n])=>`<a href="${h}" class="${k===active?"on":""}" ${k===active?'aria-current="page"':""}>
    <span class="ti">${ic(i)}${k==="review" && due ? `<span class="badge">${due > 99 ? "99+" : due}</span>` : ""}</span><span>${n}</span></a>`).join("")}</div>`;
  syncNav();
}

// ===== the account, shown right away (no "ضيف" / "المجانية" flash while Firebase loads) =====
// cloud.js (Firebase) needs 1-2 s before it knows who is signed in. Until then CL() answers from the device's copy of
// the last confirmed account (name, photo, email, plan, subscription), written by cloud.js / content.js / profile.js on
// every confirmation and removed on sign-out. A real guest has no copy, so a guest is shown as a guest at once.
// Once Firebase answers (CLOUD.ready) its word is final. The copy never holds a token: anything that needs the server
// waits for the real state (pending: true).
const ACCT_KEY = "fv-acct";
const acctSnap = ()=>{ try { const o = JSON.parse(localStorage.getItem(ACCT_KEY) || "null"); return o && o.user && o.user.uid ? o : null; } catch { return null; } };
function acctRemember(u){
  const o = acctSnap(), same = o && o.user.uid === u.uid;
  try { localStorage.setItem(ACCT_KEY, JSON.stringify({user:{uid:u.uid, displayName:u.displayName || "", email:u.email || "", photoURL:u.photoURL || ""},
    plan: same ? o.plan : undefined, sub: same ? o.sub : undefined})); } catch {}
}
function acctForget(){ try { localStorage.removeItem(ACCT_KEY); } catch {} }
function acctSet(uid, k, v){ const o = acctSnap(); if (!o || o.user.uid !== uid) return; o[k] = v; try { localStorage.setItem(ACCT_KEY, JSON.stringify(o)); } catch {} }
const CL = ()=>{
  const C = window.CLOUD;
  if (C && C.ready) return C;
  const snap = acctSnap();
  return Object.assign({enabled:true, lastSync:null, error:false}, C || {}, {user: snap ? snap.user : null, token: null, pending: true,
    signIn(){ signInSheet(); }, signOut(){ if (window.CLOUD) return window.CLOUD.signOut(); }});
};
// ===== sign-in sheet: our own screen before Google's window (Gamal 2026-12-10: the bare Google/Firebase popup looked
// cold). It says why to sign in, then ONE Google button; the popup is opened inside that tap (popup blockers allow it).
// CLOUD.signIn() everywhere opens this sheet; CLOUD.google() is the real Firebase popup (js/cloud.js).
const G_LOGO = `<svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
function signInSheet(){
  if (document.getElementById("signin")) return;
  const C = window.CLOUD;
  if (C && C.user) return;
  const w = document.createElement("div"); w.id = "signin"; w.className = "signin-wrap";
  w.innerHTML = `<div class="signin-back" data-x></div>
    <div class="signin card" role="dialog" aria-modal="true" aria-labelledby="signinT">
      <button class="icon-btn sm signin-x" data-x aria-label="مش دلوقتي">${ic("x")}</button>
      <img class="signin-logo" src="icons/fv-192.png" alt="" width="64" height="64">
      <h2 id="signinT">احفظ تقدّمك، وكمّل من أي جهاز</h2>
      <ul class="signin-list">
        <li><span class="tile-ic">${ic("cloud")}</span><span>نقطك ودروسك وغلطاتك محفوظين على حسابك، مش على الجهاز ده بس.</span></li>
        <li><span class="tile-ic">${ic("smartphone")}</span><span>ابدأ على الموبايل وكمّل على الكمبيوتر من نفس المكان.</span></li>
        <li><span class="tile-ic" style="--tc:var(--reward)">${ic("sparkles")}</span><span>لو مشترك في <bdi>Pro</bdi>، اشتراكك بيتفتح أول ما تسجّل.</span></li>
      </ul>
      <button class="g-btn wide" data-go>${G_LOGO}<span>كمّل بحساب <bdi>Google</bdi></span></button>
      <p class="hint signin-note">${ic("lock")}<span>بناخد اسمك وصورتك وإيميلك بس، ومش هننشر أي حاجة باسمك.</span></p>
    </div>`;
  document.body.append(w);
  requestAnimationFrame(()=>w.classList.add("open"));
  const close = ()=>{ w.classList.remove("open"); document.removeEventListener("cloud-change", done); document.removeEventListener("keydown", esc); setTimeout(()=>w.remove(), 220); };
  const esc = e=>{ if (e.key === "Escape") close(); };
  const go = w.querySelector("[data-go]"), label = go.innerHTML;
  const done = ()=>{ const c = window.CLOUD; if (c && c.user){ close(); const n = (c.user.displayName || "").split(" ")[0]; toast(n ? `أهلًا يا ${n}، تقدّمك بقى محفوظ` : "تقدّمك بقى محفوظ", "ok"); } };
  document.addEventListener("cloud-change", done);
  document.addEventListener("keydown", esc);
  w.querySelectorAll("[data-x]").forEach(b=>b.onclick = close);
  go.onclick = ()=>{
    const c = window.CLOUD;
    if (!c || !c.google){ toast("ثانية واحدة، بنجهّز تسجيل الدخول… جرّب تاني", "info"); return; }
    go.disabled = true; go.innerHTML = `<span class="spin" aria-hidden="true"></span><span>كمّل في نافذة <bdi>Google</bdi>…</span>`;
    Promise.resolve(c.google()).finally(()=>{ if (document.body.contains(go)){ go.disabled = false; go.innerHTML = label; } });
  };
  setTimeout(()=>go.focus({preventScroll:true}), 60);
}
function meIcon(){
  const u = CL().user;
  if (u && u.photoURL) return `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`;
  if (u) return `<span>${esc((u.displayName || u.email || "?").trim()[0].toUpperCase())}</span>`;
  return ic("user");
}
const firstName = ()=>{ const u = CL().user; return u && u.displayName ? u.displayName.trim().split(/\s+/)[0] : ""; };
// Latin digits everywhere in the UI (toLocaleTimeString("ar-EG") would switch to ٠١٢)
const clock = d=>{ const h = d.getHours(); return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2,"0")} ${h < 12 ? "ص" : "م"}`; };
/** The old account popover is gone: everything lives on the profile page now. Kept so old callers still work. */
function openMenu(){ location.href = "profile.html"; }
function closeMenu(){}
document.addEventListener("cloud-change", ()=>{ if (document.getElementById("topbar")) renderTop(); });

const PU = ()=>window.PUSH || null;
const hourLabel = h=>`${h % 12 || 12} ${h < 12 ? "الصبح" : h < 16 ? "الضهر" : h < 19 ? "العصر" : "بالليل"}`;
/** Ask for the daily reminder once the learner has finished a lesson (never on first visit), like Duolingo. */
function remindHTML(){
  const P = PU();
  if (!P || P.on || P.denied || Object.keys(S.done).length < 1 || (S.remindOff && S.remindOff > localDate())) return "";
  if (P.needsInstall) return `<div class="nudge">${ic("bell")}<div>عشان نفكّرك كل يوم: دوس <b>مشاركة</b> وبعدين <b>إضافة إلى الشاشة الرئيسية</b>، وافتح التطبيق من هناك.</div>
    <button class="icon-btn sm" data-nudge="rx" aria-label="مش دلوقتي">${ic("x")}</button></div>`;
  if (!P.canAsk) return "";
  return `<div class="nudge">${ic("bell")}<div>نفكّرك بكرة في نفس الوقت؟ <button class="txt" data-nudge="remind">فعّل التذكير اليومي</button></div>
    <button class="icon-btn sm" data-nudge="rx" aria-label="مش دلوقتي">${ic("x")}</button></div>`;
}
/** Gentle sign-in offer: guests who finished a lesson (or the placement test); dismissing snoozes it a week. */
function signInNudgeHTML(force){
  const C = CL();
  if (!C.enabled || C.user || (!force && S.nudgeOff && S.nudgeOff > localDate())) return "";
  if (!force && Object.keys(S.done).length < 1 && S.xp < 30) return "";
  return `<div class="nudge">${ic("cloud")}<div>سجّل عشان تقدّمك يتحفظ على أي جهاز. <button class="txt" data-nudge="in">سجّل بحساب Google</button></div>
    <button class="icon-btn sm" data-nudge="x" aria-label="مش دلوقتي">${ic("x")}</button></div>`;
}
function nudgeHTML(){ return remindHTML() || signInNudgeHTML(); }
function wireNudge(box, redraw){
  const i = box.querySelector('[data-nudge="in"]'), x = box.querySelector('[data-nudge="x"]');
  if (i) i.onclick = ()=>CL().signIn();
  if (x) x.onclick = ()=>{ S.nudgeOff = addDays(7); saveS(); redraw(); };
  const rx = box.querySelector('[data-nudge="rx"]'), rm = box.querySelector('[data-nudge="remind"]');
  if (rx) rx.onclick = ()=>{ S.remindOff = addDays(3); saveS(); redraw(); };
  if (rm) rm.onclick = ()=>enableReminder().then(redraw);
}
async function enableReminder(){
  try{
    if (await PU().enable(null)) toast("تمام، هنفكّرك كل يوم في وقت مذاكرتك", "ok");
    else toast("الإشعارات اتقفلت. تقدر تفتحها من إعدادات المتصفح", "bad");
  }catch(e){ if (window.logErr) logErr("push_enable_failed", (e && e.message) || String(e)); toast("ماقدرناش نفعّل التذكير على الجهاز ده", "bad"); }
}
function syncHeader(){
  const el = document.getElementById("topbar") || document.getElementById("focusbar"); if (el) document.documentElement.style.setProperty("--hdr", el.offsetHeight + "px");
  syncNav();
}
// real height of the fixed bottom bar (incl. safe-area padding) → sheet sits exactly on it, content never hides under it
function syncNav(){
  if (document.body.classList.contains("typing")) return;
  // the tab bar turns into a side rail on desktop (≥1024px): then nothing sits at the bottom
  const b = [...document.querySelectorAll(".navbar,.review-btns,.tabbar")].find(x=>x.offsetHeight && getComputedStyle(x).display !== "none" && !(x.classList.contains("tabbar") && innerWidth >= 1024));
  document.documentElement.style.setProperty("--navh", (b ? b.offsetHeight : 0) + "px");
}
addEventListener("resize", syncHeader); addEventListener("load", syncHeader);
// on-screen keyboard: hide fixed bottom bars while typing so they don't cover the text box
// Only text fields, only on touch screens. And when the keyboard is closed with the phone's back button the field keeps
// focus (no focusout): the screen grows back, so the bars come back too — «كمّل» is never hidden behind a closed keyboard.
const TEXT_FIELD = "textarea,input:not([type=checkbox]):not([type=radio]):not([type=button]):not([type=submit]):not([type=range])";
const TOUCH = matchMedia("(pointer:coarse)").matches;
let KB_BASE = window.visualViewport ? visualViewport.height : innerHeight;
document.addEventListener("focusin", e=>{ if (TOUCH && e.target.matches(TEXT_FIELD)){ document.body.classList.add("typing"); closeSheet(); } });
document.addEventListener("focusout", e=>{ if (e.target.matches(TEXT_FIELD)) document.body.classList.remove("typing"); });
if (window.visualViewport) visualViewport.addEventListener("resize", ()=>{
  const h = visualViewport.height, a = document.activeElement, f = TOUCH && a && a.matches && a.matches(TEXT_FIELD);
  if (!f){ KB_BASE = Math.max(h, innerHeight * 0.9); return; }
  if (h >= KB_BASE * 0.9 && document.body.classList.contains("typing")){ document.body.classList.remove("typing"); syncNav(); }
  else if (h < KB_BASE * 0.8 && !document.body.classList.contains("typing")){ document.body.classList.add("typing"); }
});

// ===== text boxes: the learner can't resize them (an accidental drag broke the layout), the height follows the text =====
// Every <textarea> on every page: starts at its CSS min-height, grows line by line, shrinks when text is deleted, and
// stops at TA_MAX of the screen (then scrolls inside). Measured on a hidden twin so the real box never collapses
// while measuring: the page never jumps. Typing, the mic and code that sets .value + dispatches "input" all refit.
const TA_MAX = 0.42;
/** pure: the height a box gets for its content height (px), between its min and max */
function taHeight(content, min, max){
  const h = Math.max(min, Math.min(Math.ceil(content), max));
  return {h, scroll: content > max + 1};
}
let TA_TWIN = null;
function taFit(ta){
  if (!ta || !ta.isConnected || !ta.offsetWidth) return;          // hidden (a lesson step not shown yet): fitted when it appears
  const cs = getComputedStyle(ta);
  if (!TA_TWIN){ TA_TWIN = document.createElement("textarea"); TA_TWIN.setAttribute("aria-hidden", "true"); TA_TWIN.tabIndex = -1;
    TA_TWIN.style.cssText = "position:fixed;top:0;left:0;z-index:-1;visibility:hidden;height:0;min-height:0;max-height:none;overflow:hidden;resize:none;pointer-events:none"; document.body.append(TA_TWIN); }
  for (const p of ["boxSizing","width","fontFamily","fontSize","fontWeight","fontStyle","letterSpacing","lineHeight","textTransform","wordSpacing","textIndent",
    "paddingTop","paddingBottom","paddingLeft","paddingRight","borderTopWidth","borderBottomWidth","borderLeftWidth","borderRightWidth","borderStyle","whiteSpace","wordBreak","overflowWrap","tabSize","direction"])
    TA_TWIN.style[p] = cs[p];
  TA_TWIN.style.width = ta.offsetWidth + "px";   // fixed + inside the screen: never widens an RTL page
  TA_TWIN.value = ta.value || ta.placeholder || "";
  const borders = cs.boxSizing === "border-box" ? parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth) : -(parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom));
  const min = parseFloat(cs.minHeight) || 0;
  const r = taHeight(TA_TWIN.scrollHeight + borders, min, Math.max(min, Math.round(innerHeight * TA_MAX)));
  if (ta.style.height !== r.h + "px") ta.style.height = r.h + "px";
  const ov = r.scroll ? "auto" : "hidden";
  if (ta.style.overflowY !== ov) ta.style.overflowY = ov;
}
document.addEventListener("input", e=>{ if (e.target && e.target.tagName === "TEXTAREA") taFit(e.target); }, true);
// boxes that appear later, become visible (lesson steps) or change width (rotation, desktop/phone): fit again
const TA_RO = window.ResizeObserver ? new ResizeObserver(es=>es.forEach(en=>{ const t = en.target; if (t._taw !== t.offsetWidth){ t._taw = t.offsetWidth; taFit(t); } })) : null;
function taWatch(root){ (root.tagName === "TEXTAREA" ? [root] : root.querySelectorAll ? root.querySelectorAll("textarea") : []).forEach(t=>{
  if (t === TA_TWIN || t._taOn) return; t._taOn = true; if (TA_RO) TA_RO.observe(t); taFit(t); }); }
new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>n.nodeType === 1 && taWatch(n)))).observe(document.documentElement, {childList:true, subtree:true});
document.addEventListener("DOMContentLoaded", ()=>taWatch(document));
addEventListener("resize", ()=>document.querySelectorAll("textarea").forEach(t=>t !== TA_TWIN && taFit(t)));

// ===== toast: short feedback that is always visible, wherever the user scrolled =====
let TOAST_T = null;
/** kind: ok | bad | xp (xp shows a star) | info (neutral: a setting changed, nothing was right or wrong). text is plain text. */
function toast(text, kind = "ok"){
  let t = document.getElementById("toast");
  if (!t){ t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role","status"); document.body.append(t); }
  const icn = kind === "bad" ? ic("circle-x") : kind === "xp" ? ic("star","fill") : kind === "info" ? ic("info") : ic("circle-check");
  // "+10" / "×2" / "70%" stay in LTR order inside the Arabic line (otherwise RTL shows "10+")
  t.innerHTML = icn + `<span>${arT(text).replace(/[+×]?\d+%?/g, m=>`<bdi dir="ltr">${m}</bdi>`)}</span>`; t.className = "toast show " + kind;
  if (kind === "bad") sfx("bad");
  clearTimeout(TOAST_T); TOAST_T = setTimeout(()=>t.className = "toast " + kind, Math.min(4000, 1400 + text.length * 35));   // long messages stay readable
}

// ===== tiny sounds + confetti (fun, cheap, muted with S.sound=false) =====
let AC = null;
function sfx(k){
  if (S.sound === false) return;
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume();
    const notes = k==="ok" ? [660,880] : k==="bad" ? [200,150] : k==="combo" ? [660,880,1100] : [523,659,784,1046];
    notes.forEach((f,j)=>{ const o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime + j*.09;
      o.type = k==="bad" ? "square" : "triangle"; o.frequency.value = f; o.connect(g); g.connect(AC.destination);
      g.gain.setValueAtTime(.07,t); g.gain.exponentialRampToValueAtTime(.001,t+.18); o.start(t); o.stop(t+.2); });
  }catch(e){}
}
function confetti(n = 34){
  const cs = ["#F9C23C","#FF9554","#3FD9A7","#9FB4FF","#EEF0FA","#FF8FB1"];
  for (let i=0;i<n;i++){ const p=document.createElement("i"); p.className="conf";
    p.style.left = Math.random()*98+"vw"; p.style.background = cs[i%cs.length];
    p.style.animationDelay = Math.random()*.3+"s"; p.style.width = 6+Math.random()*6+"px"; p.style.height = 10+Math.random()*8+"px";
    p.style.setProperty("--r", (Math.random()*720-360)+"deg");
    document.body.append(p); setTimeout(()=>p.remove(), 2200); }
}

// ===== bottom sheet: word meaning shown right where the user is reading =====
function sheetEl(){
  let s = document.getElementById("sheet");
  if (s) return s;
  s = document.createElement("div"); s.id = "sheet"; s.className = "sheet";
  s.innerHTML = `<div class="in"><div class="top"><button class="icon-btn say-btn" aria-label="اسمع">${ic("volume-2")}</button>
    <div class="word"></div><button class="icon-btn x" aria-label="اقفل">${ic("x")}</button></div>
    <div class="mean"></div><div class="ex"></div></div>`;
  document.body.append(s);
  s.querySelector(".x").onclick = closeSheet;
  // tap outside closes it (but not when tapping another word — that just swaps the content)
  document.addEventListener("click", e=>{
    if (!s.classList.contains("open")) return;
    if (s.contains(e.target) || e.target.closest(".w,.t,.wcard")) return;
    closeSheet();
  }, true);
  // scrolling away from the word closes it (ignore our own auto-scroll right after opening)
  addEventListener("scroll", ()=>{
    if (!s.classList.contains("open") || Date.now() - SHEET_AT < 700) return;
    if (Math.abs(scrollY - SHEET_Y) > 90) closeSheet();
  }, {passive:true});
  return s;
}
let SHEET_AT = 0, SHEET_Y = 0;
function openSheet(word, meaning, example){
  const s = sheetEl();
  s.querySelector(".word").textContent = word;
  s.querySelector(".mean").textContent = meaning || "";
  const ex = s.querySelector(".ex"); ex.textContent = example || ""; ex.style.display = example ? "" : "none";
  s.querySelector(".say-btn").onclick = ()=>speak(word, .85);
  ex.onclick = ()=>speak(example);
  s.classList.add("open");
  SHEET_AT = Date.now();
  setTimeout(()=>{ SHEET_Y = scrollY; }, 650);   // baseline after the auto-scroll settles
  SHEET_Y = scrollY;
}
function closeSheet(){
  const s = document.getElementById("sheet"); if (s) s.classList.remove("open");
  document.querySelectorAll(".w.on").forEach(x=>x.classList.remove("on"));
}

// Word-order boxes: the answer box (.built) gets the height it will need for ALL the words before the first one lands,
// so it never grows a line while the learner taps (that pushed the word bank down and the next fast tap hit the wrong
// word). Measured with invisible copies at the box's real width; re-measured if the width changes (rotation).
function reserveBuilt(built, words){
  const w = built.clientWidth;
  if (!w || +built.dataset.rw === w) return;
  const ghost = document.createElement("div");
  ghost.style.cssText = "visibility:hidden;position:absolute;top:0;display:flex;flex-wrap:wrap;gap:8px;pointer-events:none";
  ghost.innerHTML = words.map(x=>`<span class="chip">${esc(x)}</span>`).join("");
  const keep = built.style.minHeight; built.style.minHeight = "";
  const pos = built.style.position; built.style.position = "relative";
  built.append(ghost);
  const cs = getComputedStyle(built), pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth);
  ghost.style.width = built.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) + "px";
  ghost.style.left = cs.paddingLeft;
  const h = Math.ceil(ghost.getBoundingClientRect().height + pad);
  ghost.remove(); built.style.position = pos;
  built.style.minHeight = Math.max(h, parseFloat(keep) || 0) + "px";
  built.dataset.rw = w;
}
/** reserve as soon as the box is on screen (lesson steps start hidden), and again when its width changes */
function holdBuilt(built, words){
  reserveBuilt(built, words);
  if (window.ResizeObserver && !built._ro){ built._ro = new ResizeObserver(()=>reserveBuilt(built, words)); built._ro.observe(built); }
}

// scroll the next unsolved card into view (one-handed flow on phones)
function goNext(card){
  let n = card.nextElementSibling;
  while (n && !n.classList.contains("card")) n = n.nextElementSibling;
  if (n) setTimeout(()=>n.scrollIntoView({behavior:"smooth", block:"center"}), 650);
}

// ===== TTS: natural voice from /api/tts (Workers AI, cached), the browser voice only as a fallback =====
// speak(text, rate, onend)      one line; rate < .8 = slow ("أبطأ"). Long text is split.
// Pace: Aura-2 speaks at ~175-220 words/min (measured 2026-12-10) — faster than everyday native speech (~150) and
// well above what learners follow (110-140). The model has no speed setting, so the browser plays the SAME cached
// clip slower with the pitch kept (the intonation of questions/surprise stays). The learner picks the pace in the
// profile (S.speed, synced); "أبطأ" is 0.78x of that pace. One place for every speaker button: ttsRate().
// speakQueue(texts, rate, onend) reads sentence by sentence, fetching the next one while the current one plays.
// stopSpeak()                    stops everything (audio + browser voice); pending callbacks are dropped.
// prefetchSpeech(texts)          warms clips (e.g. when a lesson opens) so taps play instantly.
const TTS_SPEEDS = {calm:{r:0.68, n:"هادي", h:"حوالي 130 كلمة في الدقيقة"}, normal:{r:0.8, n:"عادي", h:"حوالي 150 كلمة في الدقيقة"}, native:{r:1, n:"سريع", h:"سرعة الصوت الأصلية"}};
const TTS_SPEED_DEFAULT = "normal";
function ttsRate(slow){
  const k = typeof S === "object" && S && TTS_SPEEDS[S.speed] ? S.speed : TTS_SPEED_DEFAULT, r = TTS_SPEEDS[k].r;
  return slow ? Math.max(0.55, Math.round(r * 0.78 * 100) / 100) : r;
}
const TTS_WAIT = 3500, TTS_MAX = 380, TTS_KEEP = 300;
const TTS_CLIPS = new Map();            // clean text -> Promise<blob URL | null>
const TTS_AUDIO = typeof Audio === "function" ? new Audio() : null;
if (TTS_AUDIO) TTS_AUDIO.preload = "auto";
let TTS_RUN = 0, TTS_DOWN_UNTIL = 0;    // RUN bumps on every play/stop; DOWN = server failing, use browser voice for a minute
// The server makes NEW clips with Workers AI's daily allowance (resets 00:00 UTC); stored clips are served without it.
// When it says the allowance is used up, the sentence plays in the device voice right away (no retry pause, no
// "server down" minute), and the next sentences still ask the server, because stored ones keep the natural voice.
const TTS_QUOTA_KEY = "fv-tts-quota";
function ttsQuotaSeen(){ try { return Date.now() < +(sessionStorage.getItem(TTS_QUOTA_KEY) || 0); } catch { return false; } }
function ttsQuotaMark(){ const d = new Date(); d.setUTCHours(24, 0, 0, 0); try { sessionStorage.setItem(TTS_QUOTA_KEY, String(d.getTime())); } catch {} }
let TTS_END = null;                     // onend of what is playing now: also called when it gets interrupted (like speechSynthesis did)
const TTS_PRE = []; let TTS_PRE_N = 0;

// same cleanup as server/modules/speech normalizeText, plus dropping anything the server would refuse (emoji, Arabic)
function ttsClean(t){
  return String(t ?? "").replace(/[\[\]]|\|[^\]]*/g,"").replace(/[‘’ʼ`´]/g,"'").replace(/[“”«»]/g,'"')
    .replace(/[–—]/g," - ").replace(/…/g,"...").replace(/[^A-Za-z0-9À-ÿ .,!?;:'"()&%$#+=\/\-]/g," ").replace(/\s+/g," ").trim();
}
// A lone word ("profit") read bare comes out flat and bored (list-reading tone); the same word said as a little
// exclamation ("Profit!") gets the lively intonation the voice has in sentences. 1-2 words without end punctuation only.
function ttsLively(s){
  return /^[A-Za-z][A-Za-z'\-]*( [A-Za-z][A-Za-z'\-]*)?$/.test(s) ? s[0].toUpperCase() + s.slice(1) + "!" : s;
}
function ttsSplit(text){
  const out = [];
  String(text ?? "").split(/\n+/).forEach(para=>{
    ttsClean(para).replace(/([.!?]+["')]*)\s+/g, "$1\n").split("\n").forEach(s=>{
      s = s.trim(); if (!s) return;
      const prev = out[out.length-1];
      if (prev && (/\b(Mr|Mrs|Ms|Dr|St|Mt|vs|etc)\.$/.test(prev) || !/[A-Za-z]{2}/.test(s)) && prev.length + s.length < TTS_MAX){ out[out.length-1] = prev+" "+s; return; }
      while (s.length > TTS_MAX){
        let cut = s.lastIndexOf(", ", TTS_MAX); if (cut < 40) cut = s.lastIndexOf(" ", TTS_MAX); if (cut < 1) cut = TTS_MAX;
        out.push(s.slice(0, cut+1).trim()); s = s.slice(cut+1).trim();
      }
      if (/[A-Za-z]/.test(s)) out.push(ttsLively(s));
    });
  });
  return out;
}
// The voice clips (MP3) end right on the last sound, and browsers drop the final frame or two of an MP3 (more so when
// it plays slowed down), which clipped the end of words. So every clip gets ~0.3 s of silent frames appended, in the
// clip's own format (read from its first frame header): whatever gets dropped is silence. Unknown formats are left as-is.
const MP3_KBPS = {1:[0,32,40,48,56,64,80,96,112,128,160,192,224,256,320], 2:[0,8,16,24,32,40,48,56,64,80,96,112,128,144,160]};
const MP3_HZ = {3:[44100,48000,32000], 2:[22050,24000,16000], 0:[11025,12000,8000]};
async function ttsPadTail(blob, sec = 0.3){
  try{
    const h = new Uint8Array(await blob.slice(0, 4).arrayBuffer());
    const ver = (h[1]>>3)&3, layer = (h[1]>>1)&3;               // ver 3 = MPEG-1, 2 = MPEG-2, 0 = MPEG-2.5; layer 1 = Layer III
    if (h.length < 4 || h[0] !== 0xFF || (h[1]&0xE0) !== 0xE0 || layer !== 1 || ver === 1) return blob;
    const br = MP3_KBPS[ver === 3 ? 1 : 2][h[2]>>4]*1000, hz = (MP3_HZ[ver]||[])[(h[2]>>2)&3];
    if (!br || !hz) return blob;
    const size = Math.floor((ver === 3 ? 144 : 72)*br/hz), n = Math.ceil(sec*hz/(ver === 3 ? 1152 : 576));
    const f = new Uint8Array(size); f[0] = 0xFF; f[1] = h[1]|1; f[2] = h[2]&0xFD; f[3] = h[3];   // no CRC, no padding byte; all-zero body = silence
    return new Blob([blob, ...Array(n).fill(f)], {type: blob.type || "audio/mpeg"});
  }catch(e){ return blob; }
}
function ttsLoad(t){
  let p = TTS_CLIPS.get(t);
  if (p) return p;                        // already fetched clips keep working offline
  if (!TTS_AUDIO || !t || Date.now() < TTS_DOWN_UNTIL || navigator.onLine === false) return Promise.resolve(null);
  p = fetch("/api/tts?text="+encodeURIComponent(t))
    .then(async r=>{ if (!r.ok || !/audio/.test(r.headers.get("content-type")||"")){
      const j = await r.json().catch(()=>({}));
      throw j.error === "ai_quota" ? "quota" : r.status; } return r.blob(); })
    .then(b=>ttsPadTail(b)).then(b=>URL.createObjectURL(b))
    .catch(e=>{
      if (e === "quota"){ TTS_CLIPS.delete(t); if (!ttsQuotaSeen()) { ttsQuotaMark(); if (window.logErr) logErr("tts_quota", "new sentences use the device voice until 00:00 UTC"); } return null; }
      if (e !== 400 && e !== 413){ TTS_CLIPS.delete(t); TTS_DOWN_UNTIL = Date.now()+60000;
        if (window.logErr) logErr("tts_failed", typeof e === "number" ? "HTTP " + e : navigator.onLine === false ? "offline" : (e && e.message) || String(e)); } return null; });
  TTS_CLIPS.set(t, p);
  if (TTS_CLIPS.size > TTS_KEEP){ const k = TTS_CLIPS.keys().next().value; TTS_CLIPS.get(k).then(u=>u && URL.revokeObjectURL(u)); TTS_CLIPS.delete(k); }
  return p;
}
function prefetchSpeech(texts){
  if (!TTS_AUDIO || (navigator.connection && navigator.connection.saveData)) return;
  [].concat(texts||[]).forEach(x=>ttsSplit(x).forEach(t=>{ if (!TTS_CLIPS.has(t) && !TTS_PRE.includes(t)) TTS_PRE.push(t); }));
  ttsPump();
}
function ttsPump(){
  while (TTS_PRE_N < 2 && TTS_PRE.length){ TTS_PRE_N++; ttsLoad(TTS_PRE.shift()).finally(()=>{ TTS_PRE_N--; ttsPump(); }); }
}

// fallback: the device voice, preferring the natural/online ones, a little slower than default
let VOICE = null;
function pickVoice(){
  const vs = speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)), us = vs.filter(v=>/en[-_]US/i.test(v.lang));
  VOICE = us.find(v=>/natural/i.test(v.name)) || us.find(v=>/online/i.test(v.name)) || vs.find(v=>/natural|online/i.test(v.name))
       || us.find(v=>/Google US English/i.test(v.name)) || us.find(v=>/samantha|aria|jenny/i.test(v.name))
       || us[0] || vs.find(v=>/en[-_]GB/i.test(v.lang)) || vs[0] || null;
}
if ("speechSynthesis" in window){ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function ttsBrowser(t, slow, done){
  if (!("speechSynthesis" in window)){ if (window.logErr) logErr("tts_no_device_voice", "no speechSynthesis"); done(); return; }
  if (!VOICE) pickVoice();
  const u = new SpeechSynthesisUtterance(t);
  u.lang = "en-US"; u.rate = Math.min(1, ttsRate(slow) + 0.05); if (VOICE) u.voice = VOICE;
  let over = false, started = false;
  const end = ()=>{ if (over) return; over = true; clearTimeout(guard); done(); };
  u.onstart = ()=>{ started = true; };
  u.onend = end;
  u.onerror = e=>{ if (e && !/interrupted|canceled/.test(e.error) && window.logErr) logErr("tts_device_" + (e.error || "error"), VOICE ? VOICE.name : "no English voice"); end(); };
  // some Android/Chrome builds never start or never fire onend: never leave the play button stuck
  const guard = setTimeout(()=>{ if (!started && window.logErr) logErr("tts_device_silent", VOICE ? VOICE.name : "no English voice"); if (!started) end(); }, 4000);
  if (speechSynthesis.paused) speechSynthesis.resume();   // Chrome can come back from a background tab paused
  speechSynthesis.speak(u);
}
function ttsPlayOne(t, slow, run, done){
  const fin = ()=>{ if (run === TTS_RUN) done(); };
  const toBrowser = ()=>{ if (run !== TTS_RUN) return; if (TTS_AUDIO) TTS_AUDIO.onended = TTS_AUDIO.onerror = null; ttsBrowser(t, slow, fin); };
  let late = false;
  const timer = setTimeout(()=>{ late = true; toBrowser(); }, TTS_WAIT);   // slow network: don't keep the learner waiting
  ttsLoad(t).then(url=>{
    clearTimeout(timer);
    if (late || run !== TTS_RUN) return;
    if (!url) return toBrowser();
    const a = TTS_AUDIO;
    a.onended = fin; a.onerror = toBrowser;
    const rate = ttsRate(slow);
    a.defaultPlaybackRate = rate;
    a.src = url;
    a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true;
    a.playbackRate = rate;
    const pr = a.play();
    if (pr) pr.catch(e=>{ if (e && e.name !== "AbortError"){ if (window.logErr) logErr("tts_play_failed", e.name + ": " + e.message); toBrowser(); } });
  });
}
function stopSpeak(){
  TTS_RUN++;
  const end = TTS_END; TTS_END = null; if (end) end();
  if (TTS_AUDIO){ TTS_AUDIO.onended = TTS_AUDIO.onerror = null; TTS_AUDIO.pause(); }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
function speakQueue(texts, rate = 0.92, onend){
  stopSpeak();
  const run = TTS_RUN, slow = rate < 0.8, list = [].concat(texts||[]).flatMap(x=>ttsSplit(x));
  let i = 0;
  TTS_END = onend || null;
  const step = ()=>{
    if (run !== TTS_RUN) return;
    if (i >= list.length){ TTS_END = null; if (onend) onend(); return; }
    const t = list[i++];
    if (list[i]) ttsLoad(list[i]);          // next sentence downloads while this one plays
    ttsPlayOne(t, slow, run, step);
  };
  step();
}
function speak(text, rate = 0.92, onend){ speakQueue([text], rate, onend); }
function canSpeak(){ return !!TTS_AUDIO || "speechSynthesis" in window; }
// iOS only lets an <audio> play later (after a fetch) if it was started once inside a tap: play 1 silent sample on the first tap
function ttsUnlock(){
  removeEventListener("pointerdown", ttsUnlock, true);
  if ("speechSynthesis" in window){ try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; u.rate = 2; speechSynthesis.speak(u); } catch {} }
  const a = TTS_AUDIO; if (!a || a.src) return;
  a.src = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";
  const pr = a.play(); if (pr) pr.then(()=>{ if (a.src.startsWith("data:")) a.pause(); }).catch(()=>{});
}
addEventListener("pointerdown", ttsUnlock, true);

// ===== Speech recognition =====
// ===== speaking: one mic button, two engines =====
// "live": the browser's own speech engine (SpeechRecognition) — the same engine the phone keyboard's voice typing
//         uses. Words appear while you speak, no server, no AI allowance. This is the PRIMARY engine whenever the
//         browser has it (it is what the speaking exercise always used, and it worked).
// "rec" : MediaRecorder + POST /api/stt (Workers AI Whisper): for browsers WITHOUT a speech engine, or a device whose
//         engine really does not work. It depends on the daily AI allowance, so it is only ever the fallback.
// Rules (stage S, 2026-12-10 — a device used to be locked into "rec" for 30 days after one heuristic failure, and
// "rec" dies every day the AI allowance runs out, so the mic "did not record"):
//  - a live failure only counts when the ENGINE says it is unavailable (service-not-allowed, language-not-supported,
//    start() throwing, engine refused while the mic is allowed) = 1 point; guesses (no audio yet, ended silent, never
//    started) = 0.5. Live is skipped only at 2 points within 3 days, and ONE live success clears it (fv-stt).
//  - the server says ai_quota / ai_down / network / offline / timeout → remembered (fv-stt-down, till 00:00 UTC for
//    the allowance, 10 min otherwise) and live is used on the very next tap, even on a device marked as broken; during
//    a recording the same tap switches to live at once ("say it again").
//  - live ends after one sentence on phones (like keyboard voice typing; continuous mode repeats words on Android).
// Every state change goes through one function, and "stop" always finishes within 1.5 s even when the engine never
// answers (some Android phones never fire onend), so the button can never get stuck on "وقّف".
// ===== AI switch (Gamal, 2026-12-10): no AI for learners until there is revenue. Off = the mic uses ONLY the browser's
// own speech engine (no recording sent to /api/stt), translations are compared with the lesson's translation (no
// /api/check verdict), the mission gets non-AI feedback. The natural voice (/api/tts) stays: stored clips cost nothing.
// Turn on again (and set AI_FEATURES=on on the server) when Workers Paid is worth it.
const AI_ON = false;
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const REC_OK = AI_ON && !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
const MIC_PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || "") || (navigator.maxTouchPoints > 1 && /Mac/.test(navigator.platform || ""));
const STT_KEY = "fv-stt", STT_DOWN_KEY = "fv-stt-down";
// previews re-send everything said so far (cost grows with the square of the length), so they stop after 25 s
const STT_MAX_MS = 60000, STT_PREVIEW_MS = 2500, STT_PREVIEW_UNTIL = 25000;
const LIVE_BROKEN_AT = 2, LIVE_FAIL_DAYS = 3;
let ACTIVE_MIC = null;               // the session that owns the microphone right now
const lsJSON = k=>{ try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
const lsSet = (k, v)=>{ try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
/** pure: is the browser engine broken on this device? (old {rec:1} records from the 30-day lock are ignored) */
function liveBrokenAt(v, now){ return !!(v && typeof v.pts === "number" && v.pts >= LIVE_BROKEN_AT && now - v.at < LIVE_FAIL_DAYS*864e5); }
/** pure: a new live failure (definitive = the engine itself said it is unavailable) */
function liveFailNext(v, why, definitive, now){
  const old = v && typeof v.pts === "number" && now - v.at < LIVE_FAIL_DAYS*864e5 ? v.pts : 0;
  return {pts: old + (definitive ? 1 : 0.5), at: now, why};
}
/** translation without AI: the lesson's translation + the learner's answer compared word by word. No right/wrong
 *  verdict (a different wording can be right too); only "very close" when it nearly matches. c = compareSpeech(ref, answer) */
function transCompareHTML(c, ref){
  const say = `<button class="say-line" data-say="${esc(ref)}">${ic("volume-2")}<span class="en">${esc(ref)}</span></button>`;
  return `<div class="aibox neutral"><div class="aihead">${ic("languages")}<span>${c.score >= 85 ? "قريبة جدًا من الترجمة الأصلية" : "دي الترجمة الأصلية، قارن بيها إجابتك"}</span></div>
    <div class="fixrow">${say}</div>
    <div class="hint">إجابتك قصاد الأصلية، والمتعلّم عليه مختلف أو ناقص عندك:</div>
    <div class="cmp-line" dir="ltr">${c.html}</div>
    <p class="ainote">لو قلتها بطريقة تانية بنفس المعنى تبقى صح برضه. المهم المعنى يوصل، واسمع الأصلية وقولها بصوت عالي.</p></div>`;
}
/** pure: until when the server transcription counts as down (the AI allowance comes back at 00:00 UTC) */
function sttDownUntil(code, now){
  if (code === "ai_quota"){ const d = new Date(now); return Math.max(now + 10*60000, Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1)); }
  return /^(ai_down|network|timeout|offline)$/.test(code || "") ? now + 10*60000 : 0;
}
/** pure: which engine a tap starts with */
function micEngine({sr, rec, broken, down}){
  if (sr && (!broken || down || !rec)) return "live";
  return rec ? "rec" : "none";
}
/** pure: the words so far from a SpeechRecognition results list (rebuilt from 0 every time: no lost or doubled words) */
function liveText(results){
  let fin = "", tmp = "";
  for (let i = 0; i < results.length; i++){
    const x = results[i], t = (x[0] && x[0].transcript || "").trim();
    if (!t) continue;
    if (x.isFinal) fin += t + " "; else tmp += t + " ";
  }
  return {fin: fin.trim(), all: (fin + tmp).trim()};
}
const liveBroken = ()=>liveBrokenAt(lsJSON(STT_KEY), Date.now());
const markLiveFail = (why, definitive)=>lsSet(STT_KEY, liveFailNext(lsJSON(STT_KEY), why, definitive, Date.now()));
const markLiveOk = ()=>{ if (localStorage.getItem(STT_KEY)) lsSet(STT_KEY, null); };
// the voice (TTS) and transcription share ONE daily AI allowance: a voice "quota" means transcription is out too
const sttDown = ()=>{ const v = lsJSON(STT_DOWN_KEY); return !!(v && Date.now() < v.until) || (typeof ttsQuotaSeen === "function" && ttsQuotaSeen()); };
const markSttDown = code=>{ const until = sttDownUntil(code, Date.now()); if (until) lsSet(STT_DOWN_KEY, {until, code}); };
const SERVER_DOWN = /^(ai_quota|ai_down|network|timeout|offline)$/;
function recMime(){
  for (const t of ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus", "audio/ogg"])
    if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) return t;
  return "";
}
/** Upload a recording. Throws an Error whose message says WHY: offline | network | timeout | ai_quota | ai_down | cancelled | <server code>.
 *  A server that can't transcribe right now is remembered (markSttDown), so the next tap uses the browser's engine. */
async function sttUpload(blob, signal){
  const fail = code=>{ markSttDown(code); return new Error(code); };
  if (navigator.onLine === false) throw fail("offline");
  let r;
  try { r = await fetch("/api/stt", {method:"POST", headers:{"content-type": (blob.type || "audio/webm").split(";")[0]}, body:blob, signal}); }
  catch (e){
    if (signal && signal.aborted && signal.reason === "done") throw new Error("cancelled");   // the session ended: not a failure
    throw fail(e && e.name === "AbortError" ? "timeout" : navigator.onLine === false ? "offline" : "network");
  }
  const j = await r.json().catch(()=>({}));
  if (!r.ok) throw fail(j.error === "ai_quota" ? "ai_quota" : r.status >= 500 ? "ai_down" : (j.error || "stt_" + r.status));
  return String(j.text || "").trim();
}
// what the learner reads when the recording could not be turned into text: the real reason + what to do now.
// liveNext: this device has the browser's own engine and it was not tried in this tap → the next tap uses it.
function sttFailText(code, liveNext){
  const type = "اكتب الجملة بإيدك، أو استخدم المايك اللي في كيبورد موبايلك.";
  const again = "دوس على المايك تاني وقول الجملة: المرة دي هنكتبها بمحرّك الكلام اللي في موبايلك، من غير السيرفر. أو " + type;
  const next = liveNext && SERVER_DOWN.test(code || "") ? again : type;
  return code === "offline" ? "إنت مش متصل بالنت دلوقتي، فمش هنقدر نحوّل صوتك لكلام بالسيرفر. " + next
       : code === "network" || code === "timeout" ? "الاتصال بالسيرفر اتقطع أو كان بطيء جدًا. تسجيلك محفوظ: ابعته تاني، أو " + (liveNext ? again : type)
       : code === "ai_quota" || code === "ai_down" ? "خدمة تحويل الصوت لكلام عندنا واقفة مؤقتًا (المشكلة مش في النت عندك). " + next
       : code === "too_long" ? "التسجيل أطول من اللازم. قول الجملة لوحدها تاني."
       : "حصلت مشكلة عندنا وإحنا بنحوّل صوتك لكلام. " + type;
}

/** Attach a mic button that writes English speech into a textarea (target) and/or calls onFinal(text).
 *  note: the small line under it, used for the live status (level bars, timer, messages).
 *  continuous:false = one sentence (shadowing): stops by itself after the learner goes quiet. */
function micButton({btn, note, lang="en-US", target, onFinal, continuous=true}){
  if (!SR && !REC_OK){ btn.disabled = true; if (note) note.textContent = "المتصفح ده مابيسجّلش صوت، اكتب بإيدك."; return; }
  const label = btn.innerHTML;
  let S1 = null;                     // current session

  const status = (html, cls = "")=>{ if (note){ note.innerHTML = html; note.className = note.className.replace(/\s*mic-st-\S+/g, "") + (cls ? " mic-st-" + cls : ""); } };
  const meter = ()=>`<span class="mic-meter" aria-hidden="true">${"<i></i>".repeat(5)}</span>`;
  const listening = (s)=>status(`${meter()}<span class="mic-say">${s.heard ? "سامعك… كمّل" : s.again ? "قول الجملة تاني…" : "بسمعك… اتكلم بالإنجليزي"}</span><span class="mic-time">${fmt(Date.now() - s.t0)}</span>`
    + (target ? "" : `<span class="mic-words en">${esc(s.text || "")}</span>`), s.engine === "live" ? "live mic-st-anim" : "live");
  const fmt = ms=>{ const t = Math.floor(ms / 1000); return Math.floor(t / 60) + ":" + String(t % 60).padStart(2, "0"); };
  const show = (s, text)=>{                       // words so far → textarea (or the note when there is none)
    s.text = text;
    if (target){ target.value = (s.base + text).trimStart(); taFit(target); target.scrollTop = target.scrollHeight; }
    else if (note){ const w = note.querySelector(".mic-words") || note.appendChild(Object.assign(document.createElement("span"), {className:"mic-words en"})); w.textContent = text; }
  };
  const ui = (s, state)=>{
    s.state = state;
    btn.classList.toggle("on", state === "listening" || state === "starting");
    btn.disabled = state === "processing";
    btn.innerHTML = state === "listening" || state === "starting" ? ic("square","fill") + "<span>وقّف</span>"
                  : state === "processing" ? `<span class="spin" aria-hidden="true"></span><span>بكتب كلامك…</span>` : label;
    if (target){ target.readOnly = state !== "idle"; target.classList.toggle("mic-target", state === "listening" || state === "processing"); }
  };
  const releaseRec = s=>{                          // free the microphone and the level meter (recording engine)
    if (s.stream) s.stream.getTracks().forEach(t=>t.stop());
    if (s.ctx) s.ctx.close().catch(()=>{});
    s.stream = s.ctx = null;
  };

  /** end of a session: final text in place, UI back to idle, onFinal called once */
  function finish(s, msg){
    if (s.done) return; s.done = true;
    clearInterval(s.tick); clearTimeout(s.kill); clearTimeout(s.watch); clearTimeout(s.maxT);
    releaseRec(s);
    if (s.abort) s.abort.abort("done");
    if (ACTIVE_MIC === s) ACTIVE_MIC = null;
    if (S1 === s) S1 = null;
    ui(s, "idle");
    const text = (s.text || "").trim();
    if (target){ target.value = (s.base + text).trim(); target.dispatchEvent(new Event("input", {bubbles:true})); }
    if (msg) status(msg, "msg");
    else if (!text) status("مسمعتش كلام. قرّب الموبايل من بُقّك واتكلم بصوت واضح.", "msg");
    else status(target ? "" : `<span class="mic-words en">${esc(text)}</span>`);
    if (onFinal) onFinal(text);
  }

  // ---------- engine 1: the browser's speech recognition (primary) ----------
  function startLive(s){
    const r = s.sr = new SR();
    r.lang = lang; r.interimResults = true; r.maxAlternatives = 1;
    r.continuous = continuous && !MIC_PHONE;       // phones: one sentence, like keyboard voice typing (continuous repeats words on Android)
    let fin = "", okMarked = false;
    const heard = ()=>{ s.audio = true; clearTimeout(s.watch); };
    /** the engine did not work this time. weight: "def" = the engine said it is unavailable, "guess" = it looked dead,
     *  null = not this device's fault (permission prompt, network). Carries on with the recording engine in the same
     *  tap — unless the server is known to be down, then the learner is told at once instead of speaking for nothing. */
    const fallback = (why, weight)=>{
      if (s.done || s.engine !== "live") return;
      if (window.logErr) logErr("mic_live_" + why, sttDown() ? "server also down" : REC_OK ? "switching to recording" : "no recording engine");
      try { r.onend = r.onerror = r.onresult = null; r.abort(); } catch {}
      clearInterval(s.tick); clearTimeout(s.watch);
      if (s.stopped){ s.text = s.text || fin; return finish(s); }   // the learner pressed stop: never start recording behind their back
      if (weight && !s.noGesture) markLiveFail(why, weight === "def");
      s.liveFailed = true;
      if (s.noGesture) return finish(s, "دوس على المايك تاني وقول الجملة، أو اكتبها بإيدك.");
      if (!REC_OK){   // browser engine only (AI off): say what really happened and what to do
        const kb = "، أو اكتب بإيدك، أو استخدم المايك اللي في كيبورد موبايلك.";
        return finish(s, why === "network" ? "محرّك الكلام في الموبايل محتاج نت. اتأكد إنك متصل، ودوس على المايك تاني" + kb
          : why === "audio-capture" ? "المايك مش متاح دلوقتي، ممكن يكون فيه برنامج تاني بيستخدمه. اقفله ودوس تاني" + kb
          : why === "no_start" ? "المايك ماشتغلش. لو ظهرلك طلب إذن المايك وافق عليه، ودوس تاني" + kb
          : "محرّك الكلام في المتصفح ده مش شغال. جرّب من Google Chrome" + kb); }
      if (sttDown()) return finish(s, weight === "def"
        ? "محرّك الكلام في المتصفح ده مش شغال، وخدمة تحويل الصوت عندنا واقفة مؤقتًا. اكتب الجملة بإيدك، أو استخدم المايك اللي في كيبورد موبايلك."
        : "مسمعتش صوت من المايك. دوس على المايك تاني واتكلم على طول، أو اكتب الجملة بإيدك.");
      s.engine = "rec"; s.text = ""; startRec(s, true);
    };
    // never started (the permission prompt can take a while, so this one is long and not counted against the device)
    s.watch = setTimeout(()=>{ if (!s.started) fallback("no_start", null); }, 12000);
    // Started: from here the ENGINE decides (it ends by itself, or says no-speech). No guessing from missing sound
    // events: Android's engine often sends none until the first words (2026-12-10: a working engine was dropped after
    // 5 s for "no_audio" and the tap went to the server, which was out of allowance → "the mic does not record").
    // The only safety net: an engine that stays silent for 20 s is ended (the button never stays on "وقّف").
    r.onstart = ()=>{ s.started = true; s.tStart = Date.now(); ui(s, "listening"); listening(s);
      clearTimeout(s.watch); s.watch = setTimeout(()=>{ if (!s.audio && !s.done && s.engine === "live"){
        if (window.logErr) logErr("mic_live_silent", "no sound and no words for 20 s");
        markLiveFail("silent", false); try { r.onend = null; r.abort(); } catch {} finish(s, "مسمعتش صوت. دوس على المايك تاني واتكلم على طول، أو اكتب الجملة بإيدك."); } }, 20000);
      s.tick = setInterval(()=>{ const t = note && note.querySelector(".mic-time"); if (t) t.textContent = fmt(Date.now() - s.t0); }, 500); };
    r.onaudiostart = r.onsoundstart = heard;
    r.onspeechstart = ()=>{ heard(); s.heard = true; if (s.state === "listening") listening(s); };
    r.onresult = e=>{
      heard(); s.heard = true;
      const t = liveText(e.results);
      fin = t.fin;
      if (t.all && !okMarked){ okMarked = true; markLiveOk(); }   // the engine works here: forget any earlier failure
      show(s, t.all);
      listening(s);
    };
    r.onerror = async e=>{
      if (e.error === "aborted") return;
      if (e.error === "no-speech"){ if (window.logErr) logErr("mic_no_speech", "live engine heard nothing"); return finish(s, "مسمعتش حاجة. دوس على المايك واتكلم على طول."); }
      if (e.error === "not-allowed"){
        // a refused mic permission vs. a missing speech service (Android without Google's engine reports this too)
        let st = "prompt"; try { st = (await navigator.permissions.query({name:"microphone"})).state; } catch {}
        if (st === "denied"){ if (window.logErr) logErr("mic_denied", "microphone permission refused");
          return finish(s, "المايك مقفول للموقع ده. افتح إعدادات الموقع (علامة القفل جنب اللينك) واسمح بالمايك."); }
        return fallback(e.error, st === "granted" ? "def" : null);   // mic allowed but the engine refused: that is the engine
      }
      fallback(e.error, /^(network|audio-capture)$/.test(e.error) ? null : "def");   // service-not-allowed, language-not-supported…
    };
    r.onend = ()=>{
      if (s.engine !== "live") return;
      // ended at once with nothing at all = the engine did not really run → recording; ended later = nobody spoke
      if (!s.audio && !fin && !s.text && !s.stopped){
        if (!s.tStart || Date.now() - s.tStart < 1500) return fallback("ended_silent", "guess");
        if (window.logErr) logErr("mic_no_speech", "live engine ended without words");
        return finish(s, "مسمعتش حاجة. دوس على المايك واتكلم على طول.");
      }
      if (fin && !(s.text || "").startsWith(fin)) s.text = fin;   // else keep the trailing interim words too (some engines end without a final)
      finish(s);
    };
    s.stop = ()=>{                                  // the button: stop now, and never wait more than 1.5 s
      s.stopped = true;
      try { r.stop(); } catch {}
      s.kill = setTimeout(()=>{ try { r.abort(); } catch {} s.text = s.text || fin; finish(s); }, 1500);
    };
    try { r.start(); } catch { fallback("start_failed", "def"); }
  }

  // the server can't transcribe right now, found out while the learner is still speaking: carry on with the browser's
  // engine in the same tap (what was said so far is lost: they are asked to say it again)
  function recToLive(s){
    if (s.mr){ s.mr.ondataavailable = s.mr.onstop = null; try { if (s.mr.state !== "inactive") s.mr.stop(); } catch {} }
    clearInterval(s.tick); clearTimeout(s.kill); clearTimeout(s.maxT);
    releaseRec(s);
    if (s.abort) s.abort.abort("done");
    if (window.logErr) logErr("mic_rec_to_live", s.failCode || "server down");
    s.engine = "live"; s.text = ""; s.heard = false; s.audio = false; s.started = false; s.again = true; s.noGesture = true; s.t0 = Date.now();
    if (target) target.value = s.base.trim();
    note && note.classList.remove("mic-st-anim");
    startLive(s);
  }

  // transcription failed: keep what was heard, say why, and offer to send the SAME recording again (no re-speaking).
  // Least bad when the server is down and this device has the browser engine: the next tap uses that engine.
  function failed(s, code){
    if (window.logErr) logErr("mic_" + (code || "failed"), s.engine === "rec" ? "recording upload" : "live");
    const blob = s.blob, had = (s.text || "").trim(), liveNext = !!SR && !s.liveFailed;
    finish(s, (had ? "ده اللي لحقنا نكتبه قبل ما الاتصال يقف، راجعه. " : "") + esc(sttFailText(code, liveNext))
      + (blob && code !== "too_long" ? ` <button type="button" class="txt mic-retry">${ic("rotate-ccw")}<span>ابعت التسجيل تاني</span></button>` : ""));
    const rb = note && note.querySelector(".mic-retry");
    if (rb) rb.onclick = async ()=>{
      rb.disabled = true; rb.innerHTML = `<span class="spin" aria-hidden="true"></span><span>بنبعته…</span>`;
      try {
        const t = await sttUpload(blob);
        if (!t){ status("مسمعناش كلام واضح في التسجيل. قرّب الموبايل من بُقّك واتكلم تاني.", "msg"); return; }
        if (target){ target.value = ((target.value.trim() ? target.value.trim() + " " : "") + t).trim(); target.dispatchEvent(new Event("input", {bubbles:true})); status(""); }
        else status(`<span class="mic-words en">${esc(t)}</span>`);
        if (onFinal) onFinal(t);
      } catch (e){ if (window.logErr) logErr("mic_retry_" + ((e && e.message) || "failed"), "resend recording"); status(esc(sttFailText(e && e.message, liveNext)), "msg"); }
    };
    if (target && !liveNext && (code === "ai_quota" || code === "ai_down" || code === "offline")) setTimeout(()=>target.focus({preventScroll:true}), 50);
  }

  // ---------- engine 2: record + Whisper (/api/stt), the fallback ----------
  async function startRec(s, switched){
    ui(s, "starting");
    status(switched ? "ثانية… بنشغّل التسجيل" : "ثانية…", "msg");
    try { s.stream = await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}}); }
    catch (e){
      return finish(s, e && e.name === "NotAllowedError" ? "المايك مقفول للموقع ده. افتح إعدادات الموقع (علامة القفل جنب اللينك) واسمح بالمايك."
                     : e && e.name === "NotFoundError" ? "مفيش مايك متوصّل بالجهاز." : "المايك مش شغال دلوقتي، جرّب تاني.");
    }
    if (s.done){ releaseRec(s); return; }
    const mime = recMime(), chunks = [];
    const mr = s.mr = new MediaRecorder(s.stream, mime ? {mimeType:mime} : undefined);
    const type = mr.mimeType || mime || "audio/webm";
    s.abort = new AbortController();
    // sound level: drives the bars (so the learner SEES they are heard), silence detection, and "nothing was said".
    // The AudioContext is made in the tap itself (browsers keep one made later paused, iPhones always). If it still
    // does not run, levels are UNKNOWN: then nothing is judged by level (the audio is always sent, the bars just
    // animate, and one-sentence mode stops when the transcript stops changing) — never a false "I heard nothing".
    let peak = 0, lastLoud = 0;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!s.ctx && AC) s.ctx = new AC();
      if (s.ctx && s.ctx.state !== "running") await Promise.race([s.ctx.resume(), new Promise(r=>setTimeout(r, 400))]);
      s.levelKnown = !!s.ctx && s.ctx.state === "running";
      if (s.levelKnown){
        const an = s.ctx.createAnalyser(); an.fftSize = 512;
        s.ctx.createMediaStreamSource(s.stream).connect(an);
        const buf = new Uint8Array(an.fftSize);
        s.level = ()=>{ an.getByteTimeDomainData(buf); let m = 0; for (const v of buf) m = Math.max(m, Math.abs(v - 128)); return m / 128; };
      }
    } catch { s.levelKnown = false; }
    if (!s.levelKnown){ s.level = ()=>0; peak = 1; }
    if (s.done){ releaseRec(s); return; }
    let sent = 0, busy = false, lastPrev = 0, stable = 0;
    const preview = async ()=>{                     // transcribe what was said so far (words appear while speaking)
      if (busy || s.done || s.state !== "listening" || s.engine !== "rec") return;
      if (chunks.length === sent){                 // no new audio since the last look (the track went quiet)
        if (!continuous && !s.levelKnown && s.text) s.stop();
        return;
      }
      if (Date.now() - s.t0 > STT_PREVIEW_UNTIL || peak < 0.06) return;
      busy = true; sent = chunks.length;
      try {
        const t = await sttUpload(new Blob(chunks, {type}), s.abort.signal);
        s.previewOk = true;
        if (!s.done && s.state === "listening" && s.engine === "rec" && t){
          s.heard = true; stable = t === s.text ? stable + 1 : 0; show(s, t);
          if (!continuous && !s.levelKnown && stable >= 1) s.stop();   // one sentence, levels unknown: the words stopped changing
        }
      } catch (e){
        const code = e && e.message;
        // the server can't transcribe at all right now: switch to the browser's engine at once (same tap), or tell
        // the learner at once (keeping what was recorded) when there is none
        if (!s.done && s.state === "listening" && s.engine === "rec" && !s.previewOk && /^(ai_quota|ai_down|offline)$/.test(code)){
          s.failCode = code; busy = false;
          return SR && !s.liveFailed ? recToLive(s) : s.stop();
        }
      }
      busy = false;
    };
    mr.ondataavailable = e=>{ if (e.data && e.data.size) chunks.push(e.data); };
    mr.onstop = async ()=>{
      if (s.done || s.engine !== "rec") return;
      if (peak < 0.06){ if (window.logErr) logErr("mic_silent_recording", "peak " + peak.toFixed(3)); return finish(s, "مسمعتش صوت. قرّب الموبايل من بُقّك واتكلم بصوت أعلى."); }
      s.blob = new Blob(chunks, {type});
      if (s.failCode) return failed(s, s.failCode);
      ui(s, "processing"); status(`<span class="mic-say">بكتب كلامك…</span>`, "msg");
      // one quiet retry for a dropped connection or a passing server error (not when the AI allowance is used up)
      for (let attempt = 0; ; attempt++){
        const ctl = new AbortController(), to = setTimeout(()=>ctl.abort(), 20000);
        try { s.text = await sttUpload(s.blob, ctl.signal); clearTimeout(to); return finish(s, s.text ? "" : "مسمعناش كلام واضح في التسجيل. قرّب الموبايل من بُقّك واتكلم تاني."); }
        catch (e){
          clearTimeout(to);
          const code = e && e.message;
          if (attempt === 0 && /^(network|timeout|ai_down)$/.test(code) && !s.done){ await new Promise(r=>setTimeout(r, 1200)); continue; }
          return failed(s, code);
        }
      }
    };
    s.stop = ()=>{
      clearInterval(s.tick);
      try { if (mr.state !== "inactive") mr.stop(); else mr.onstop(); } catch { mr.onstop && mr.onstop(); }
      s.kill = setTimeout(()=>{ if (s.state !== "processing" && s.engine === "rec") finish(s); }, 1500);   // the recorder never answered
    };
    mr.start(1000);
    s.t0 = Date.now(); ui(s, "listening"); listening(s);
    if (!s.levelKnown && note) note.classList.add("mic-st-anim");
    const bars = ()=>note && note.querySelectorAll(".mic-meter i");
    s.tick = setInterval(()=>{
      const lv = s.level(); peak = Math.max(peak, lv);
      if (lv > 0.08){ lastLoud = Date.now(); if (!s.heard){ s.heard = true; } }
      if (s.levelKnown){ const b = bars(); if (b && b.length) b.forEach((x, i)=>x.style.transform = `scaleY(${Math.min(1, 0.18 + lv * (1.6 + (i % 3) * 0.5))})`); }
      else if (note && !note.classList.contains("mic-st-anim")) note.classList.add("mic-st-anim");
      const tEl = note && note.querySelector(".mic-time"); if (tEl) tEl.textContent = fmt(Date.now() - s.t0);
      const say = note && note.querySelector(".mic-say"); if (say && s.heard && s.state === "listening") say.textContent = "سامعك… كمّل";
      if (Date.now() - lastPrev >= STT_PREVIEW_MS){ lastPrev = Date.now(); preview(); }
      // one sentence (shadowing): stop by itself 1.4 s after the learner stops talking
      if (!continuous && s.levelKnown && s.heard && Date.now() - lastLoud > 1400) s.stop();
      if (!continuous && Date.now() - s.t0 > 15000) s.stop();      // one sentence never needs more than 15 s
    }, 100);
    s.maxT = setTimeout(()=>{ if (!s.done && s.state === "listening" && s.engine === "rec"){ toast("وقفنا عند دقيقة، ابعت ده وكمّل في تسجيل تاني", "info"); s.stop(); } }, STT_MAX_MS);
  }

  btn.onclick = ()=>{
    if (S1){ if (S1.state === "listening" || S1.state === "starting"){ (S1.stop || (()=>finish(S1)))(); } return; }
    if (ACTIVE_MIC && ACTIVE_MIC.stop) ACTIVE_MIC.stop();
    stopSpeak();
    const s = S1 = ACTIVE_MIC = {base: target && target.value.trim() ? target.value.trim() + " " : "", text:"", t0:Date.now(), heard:false};
    s.engine = micEngine({sr: !!SR, rec: REC_OK, broken: liveBroken(), down: sttDown()});
    ui(s, "starting"); status("ثانية…", "msg");
    if (s.engine === "rec"){   // inside the tap: allowed to run (only for the recorder: the browser engine needs no AudioContext)
      try { const AC = window.AudioContext || window.webkitAudioContext; if (AC){ s.ctx = new AC(); s.ctx.resume().catch(()=>{}); } } catch {}
      startRec(s, false);
    } else startLive(s);
  };
}

// ===== text compare for shadowing =====
// numbers are compared as words: the speech engines write "$50,000" / "5%" where the lesson may say "fifty thousand dollars"
const NUM_SMALL = ["zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen"];
const NUM_TENS = ["","","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety"];
function numWords(n){
  if (n < 20) return NUM_SMALL[n];
  if (n < 100) return NUM_TENS[Math.floor(n / 10)] + (n % 10 ? " " + NUM_SMALL[n % 10] : "");
  if (n < 1000) return NUM_SMALL[Math.floor(n / 100)] + " hundred" + (n % 100 ? " " + numWords(n % 100) : "");
  for (const [v, w] of [[1e9,"billion"],[1e6,"million"],[1e3,"thousand"]]) if (n >= v) return numWords(Math.floor(n / v)) + " " + w + (n % v ? " " + numWords(n % v) : "");
  return String(n);
}
function spellNumbers(s){
  return s.replace(/\$\s?(\d[\d,]*(?:\.\d+)?)/g, "$1 dollars").replace(/(\d[\d,]*(?:\.\d+)?)\s?%/g, "$1 percent")
    .replace(/\d[\d,]*(?:\.\d+)?/g, m=>{
      const [i, d] = m.replace(/,/g, "").split("."); const n = +i;
      if (!Number.isFinite(n) || n >= 1e12) return m;
      return numWords(n) + (d ? " point " + d.split("").map(x=>NUM_SMALL[+x]).join(" ") : "");
    });
}
// contractions are compared in full ("I'm" = "I am", "don't" = "do not"); "'s" stays (it can be "is", "has" or a possessive)
function expandContractions(s){
  return s.replace(/\bwon't\b/g, "will not").replace(/\bcan't\b/g, "can not").replace(/\bcannot\b/g, "can not").replace(/\bshan't\b/g, "shall not")
    .replace(/n't\b/g, " not").replace(/'re\b/g, " are").replace(/'ve\b/g, " have").replace(/'ll\b/g, " will").replace(/'d\b/g, " would").replace(/\bi'm\b/g, "i am");
}
function normWords(s){ return expandContractions(spellNumbers(s.toLowerCase()).replace(/[’']/g,"'")).replace(/[^a-z0-9' ]+/g," ").split(/\s+/).filter(Boolean); }
function compareSpeech(target, said){
  const T = normWords(target), A = normWords(said);
  // LCS on words
  const dp = Array(T.length+1).fill(0).map(()=>Array(A.length+1).fill(0));
  for (let i=1;i<=T.length;i++) for (let j=1;j<=A.length;j++)
    dp[i][j] = T[i-1]===A[j-1] ? dp[i-1][j-1]+1 : Math.max(dp[i-1][j], dp[i][j-1]);
  const hit = new Set(); let i=T.length, j=A.length;
  while (i>0 && j>0){ if (T[i-1]===A[j-1]){ hit.add(i-1); i--; j--; } else if (dp[i-1][j]>=dp[i][j-1]) i--; else j--; }
  const score = T.length ? Math.round(hit.size / Math.max(T.length, A.length*0.9) * 100) : 0;
  return {score: Math.min(100, score), html: T.map((w,k)=>`<span class="${hit.has(k)?"hit":"miss"}">${w}</span>`).join(" ")};
}

// ===== SRS (Leitner) =====
const BOX_DAYS = [0, 1, 3, 7, 14, 30, 60];
function srsAdd(word){ if (!S.srs[word[0]]) S.srs[word[0]] = {ar:word[1], ex:word[2]||"", box:0, due:localDate()}; }
function srsDue(){ const t = localDate(); return Object.entries(S.srs).filter(([,v])=>v.due <= t); }
function srsAnswer(key, known){
  const c = S.srs[key]; if (!c) return;
  c.box = known ? Math.min(BOX_DAYS.length-1, c.box+1) : 0;
  c.due = known ? addDays(BOX_DAYS[c.box]) : localDate();
  c.at = Date.now();   // last answer wins on merge (a forgotten word stays forgotten on every device)
  saveS();
}

function esc(s){ return String(s).replace(EMOJI,"").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function shuffle(a){ return a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]); }
function trackOf(id){ return TRACKS.find(t=>t.id===id.split("-")[0]); }
function lessonById(id){ return LESSONS.find(l=>l.id===id); }
function nextLesson(){ return ORDER.map(lessonById).find(l=>l && !S.done[l.id]); }

// ===== mistakes: every wrong answer (lessons, drills, placement) comes back in review until it's right twice =====
// payload: {t:"mcq", q:"English stem (___ = gap)", ar?:"Arabic prompt", opts:[...], a:"right option", say?, text?, why?, src?}
//       or {t:"order", en:"English sentence", ar:"Arabic meaning"}
const MIST_OK = 2;
function mistake(key, payload){
  if (!key || !payload) return;
  S.mist[key] = Object.assign({}, payload, {ok: 0, at: Date.now()});
  saveS();
}
/** right → one step closer to cleared (2 rights = gone); wrong → back to 0 */
function mistakeAnswer(key, right){
  const m = S.mist[key]; if (!m || m.gone) return;
  if (right && (m.ok||0) + 1 >= MIST_OK) S.mist[key] = {gone: 1, at: Date.now()};
  else { m.ok = right ? (m.ok||0) + 1 : 0; m.at = Date.now(); }
  saveS();
}
function mistakesDue(){ return Object.entries(S.mist).filter(([,v])=>v && !v.gone && (v.t === "mcq" ? v.opts && v.opts.length > 1 : v.en)); }
// cleared entries only exist so a merge with an older copy doesn't bring them back; forget them after 60 days
(function(){ const old = Date.now() - 60*864e5; let ch = false;
  for (const k in S.mist) if (S.mist[k] && S.mist[k].gone && S.mist[k].at < old){ delete S.mist[k]; ch = true; }
  if (ch) localStorage.setItem(KEY, JSON.stringify(S)); })();

// ===== celebrations: short, smooth, no emoji. Earned anywhere, shown at a calm moment (never mid-question) =====
const CEFR = ["A1","A2","B1","B2","C1"];
const RANK_LINE = ["", "", "بدأت تاخد على الإنجليزي. كمّل كده", "المذاكرة بقت عادة عندك، وده أهم حاجة", "إنت كده بتلمع",
  "مستواك بقى يفرّح، الناس هتاخد بالها", "بطل بجد. الكلام بقى بيطلع منك أسهل", "أسطورة. قليلين اللي بيوصلوا هنا", "خلاص، قربت تتكلم زي أهلها"];
// the queue is device-local (not in S, so it never syncs to another device)
const CQ_KEY = "fluent_celq";
const celQ = ()=>{ try{ return JSON.parse(localStorage.getItem(CQ_KEY)) || []; }catch(e){ return []; } };
function celebrate(o){ const q = celQ(); q.push(o); localStorage.setItem(CQ_KEY, JSON.stringify(q.slice(-6))); }
/** once-only milestone (key remembered in S.cel and synced, so it never repeats on another device) */
function milestone(key, o){ if (S.cel[key]) return false; S.cel[key] = localDate(); celebrate(o); saveS(); return true; }
function checkMilestones(){
  const lv = levelInfo();
  if (S.lvlSeen == null) S.lvlSeen = lv.idx;
  if (lv.idx > S.lvlSeen){ S.lvlSeen = lv.idx;
    celebrate({ic:"trophy", kicker:"اترقّيت", title:`بقيت «${lv.name}»`, line: RANK_LINE[lv.idx] || "كمّل، الجاي أحلى", big:1}); }
  const k = Math.floor(S.xp / 250);
  if (S.ptsSeen == null) S.ptsSeen = k;
  if (k > S.ptsSeen){ S.ptsSeen = k;
    if (!celQ().some(c=>c.big)) celebrate({ic:"star", kicker:"نقط", title:`${k*250} نقطة`, line:"كل نقطة دي جملة فهمتها أو كلمة اتعلمتها"}); }
  if (dailyXP() >= S.goal && S.goalHit !== localDate()){ S.goalHit = localDate();
    toast("خلّصت هدف النهارده", "ok");
    celebrate({ic:"target", kicker:"هدف النهارده", title:"خلّصت هدفك", line:"كده يومك اتحسب. أي حاجة زيادة دي بونص"}); }
  const st = streakNow();
  [[3,"3 أيام ورا بعض","العادة بدأت تتبني. ماتقطعهاش"],[7,"أسبوع كامل","أسبوع من غير ما تفوّت يوم. ده التزام بجد"],
   [30,"شهر كامل","30 يوم ورا بعض. إنت كده غيّرت حياتك فعلًا"],[100,"100 يوم","مية يوم. مفيش كلام يوصف ده"]]
    .forEach(([n,t,l])=>{ if (st >= n) milestone("s"+n, {ic:"flame", kicker:"الـ streak", title:t, line:l}); });
  saveS();
}
let CELE_ON = false; const CELE_AFTER = [];
/** show queued celebrations one after another (call at calm points: page load, lesson end, round end); done() runs after the last */
function flushCelebrations(done){
  const q = celQ();
  if (done) CELE_AFTER.push(done);
  if (CELE_ON) return;
  if (!q.length){ CELE_AFTER.splice(0).forEach(f=>f()); return; }
  const o = q.shift(); localStorage.setItem(CQ_KEY, JSON.stringify(q));
  CELE_ON = true;
  const w = document.createElement("div"); w.className = "cele"; w.setAttribute("role","dialog"); w.setAttribute("aria-modal","true"); w.setAttribute("aria-label", o.title);
  w.innerHTML = `<div class="cele-card"><div class="cele-ic">${ic(o.ic || "sparkles", o.ic === "star" ? "fill" : "")}</div>
    ${o.kicker ? `<div class="cele-k">${arT(o.kicker)}</div>` : ""}<h2>${arT(o.title)}</h2><p class="muted">${arT(o.line || "")}</p>
    <button class="primary wide" data-ok><span>${o.cta || "تمام"}</span>${ic("chevron-left")}</button></div>`;
  document.body.append(w);
  sfx(o.big ? "win" : "ok"); if (o.big) confetti();
  requestAnimationFrame(()=>w.classList.add("in"));
  const btn = w.querySelector("[data-ok]"); btn.focus({preventScroll:true});
  const close = ()=>{ document.removeEventListener("keydown", key); w.classList.remove("in"); w.classList.add("out");
    setTimeout(()=>{ w.remove(); CELE_ON = false; flushCelebrations(); }, 220); };
  const key = e=>{ if (e.key === "Escape" || e.key === "Enter"){ e.preventDefault(); close(); } };
  btn.onclick = close; w.onclick = e=>{ if (e.target === w) close(); };
  document.addEventListener("keydown", key);
}
document.addEventListener("practiced", checkMilestones);
// people who had progress before celebrations existed: start counting from where they are (no flood of old milestones)
if (S.lvlSeen == null && S.xp > 0){
  S.lvlSeen = levelInfo().idx; S.ptsSeen = Math.floor(S.xp / 250);
  [3,7,30,100].forEach(n=>{ if (streakNow() >= n) S.cel["s"+n] = localDate(); });
  if (Object.keys(S.done).length) S.cel.first = localDate();
  localStorage.setItem(KEY, JSON.stringify(S));
}

// ===== soft UI click on choices, chips and buttons (WebAudio, respects the sounds setting) =====
function tick(){
  if (S.sound === false) return;
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume();
    const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
    o.type = "triangle"; o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(700, t + .04);
    f.type = "lowpass"; f.frequency.value = 2400;
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.05, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .06);
    o.connect(f); f.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .07);
  }catch(e){}
}
document.addEventListener("pointerdown", e=>{
  if (e.button) return;
  const b = e.target.closest("button,a.primary,a.secondary,a.row-item,a.unit,a.me,.tabbar a,.pick,label.switch,.seg button");
  if (b && !b.disabled && !b.classList.contains("used")) tick();
}, true);

// ===== smooth show/hide for content that arrives later (no layout jump): the grid-rows 0fr → 1fr trick =====
function reveal(el, html){
  let inner = el.firstElementChild;
  if (!inner || !inner.classList.contains("rv-in")){ el.classList.add("rv"); el.innerHTML = `<div class="rv-in"></div>`; inner = el.firstElementChild; }
  if (html){ inner.innerHTML = html; requestAnimationFrame(()=>el.classList.add("open")); }
  else { el.classList.remove("open"); setTimeout(()=>{ if (!el.classList.contains("open")) inner.innerHTML = ""; }, 320); }
  return inner;
}
/** daily goal ring (SVG progress, primary colour) */
function ringHTML(v, max, label){
  const r = 26, c = 2*Math.PI*r, p = Math.max(0, Math.min(1, max ? v/max : 0));
  return `<span class="ring" role="img" aria-label="${label || ""}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" class="ring-bg"/>
    <circle cx="32" cy="32" r="${r}" class="ring-fg" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c*(1-p)).toFixed(1)}"/></svg>
    ${p >= 1 ? ic("check","ring-ic") : `<b>${Math.round(p*100)}%</b>`}</span>`;
}
