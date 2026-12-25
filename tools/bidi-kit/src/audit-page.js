// bidi-kit / audit-page.js
// Runs INSIDE a page (any page, any framework). Measures where every character really lands on screen and compares it with
// the order the author wrote it in. Never guesses from the source text: it looks at the rendered result.
//
//   const report = window.bidiAudit();            // whole page
//   const report = window.bidiAudit({root: el});  // one subtree
//   window.bidiAudit.mark(report.issues);         // draw numbered red boxes on the offenders (for screenshots)
//
// Vocabulary: E = English/Latin letter or 0-9 digit, A = Arabic letter, S = space, N = any other neutral character.
// A "run" is a maximal stretch of one script, including the neutrals BETWEEN two letters of that script (so "such , so"
// and "good enough" are one run each). The author's intent is: a run reads as one unit in its own direction.
(() => {
  const SKIP = "script,style,noscript,textarea,input,select,option,pre,code,kbd,svg,canvas,[data-bidi-skip]";
  const RE_AR = /\p{Script=Arabic}/u, RE_L = /\p{L}/u, RE_EN = /[A-Za-z\u00C0-\u024F0-9]/, RE_SP = /\s/;
  const cls = ch => RE_EN.test(ch) ? "E" : (RE_AR.test(ch) && RE_L.test(ch)) || /[\u0660-\u0669]/.test(ch) ? "A" : RE_SP.test(ch) ? "S" : "N";
  const LATIN_PUNCT = /[.,;:!?]/;
  // an Arabic comma / question mark / guillemet, an ellipsis or an arrow separates two units: "«good enough»، «so weak»" is TWO runs
  const BREAKERS = /[«»،؛؟…·•|—()\[\]\u2190-\u2194\u21D0-\u21D4]/;

  function blockOf(el) {
    while (el && el.parentElement && /^(inline|contents)/.test(getComputedStyle(el).display)) el = el.parentElement;
    return el;
  }
  function firstStrong(s) { for (const ch of s) { const c = cls(ch); if (c === "E") return "ltr"; if (c === "A") return "rtl"; } return null; }
  function effectiveDir(el, text) {
    const cs = getComputedStyle(el);
    if (cs.unicodeBidi === "plaintext" || el.closest("[dir=auto]") === el) return firstStrong(text) || cs.direction;
    return cs.direction;
  }
  const where = el => el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");

  function collect(root) {
    const blocks = new Map();
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode(n) {
      if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
      const p = n.parentElement;
      if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
      const cs = getComputedStyle(p);
      if (cs.visibility === "hidden" || cs.display === "none") return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    } });
    for (let n; (n = tw.nextNode()); ) {
      const b = blockOf(n.parentElement);
      if (!blocks.has(b)) blocks.set(b, []);
      blocks.get(b).push(n);
    }
    return blocks;
  }

  function unitOf(el) {
    for (; el && el.parentElement; el = el.parentElement) { const d = getComputedStyle(el).display; if (d !== "inline" && d !== "contents") return el; }
    return el;
  }
  function measure(nodes) {
    const chars = [], range = document.createRange();
    for (const node of nodes) {
      const v = node.nodeValue;
      for (let i = 0; i < v.length; i++) {
        const ch = v[i];
        if (/[\uD800-\uDFFF\u064B-\u065F\u0670\u200B-\u200F\u2066-\u2069]/.test(ch)) continue;   // marks / surrogates / bidi controls: no geometry of their own
        const c = { ch, k: cls(ch), r: null, fs: 16, u: unitOf(node.parentElement), el: node.parentElement };
        if (c.k !== "S") {
          range.setStart(node, i); range.setEnd(node, i + 1);
          const rr = [...range.getClientRects()].find(r => r.width > 0 && r.height > 0);
          if (rr) { c.r = { l: rr.left, r: rr.right, t: rr.top, b: rr.bottom, cx: (rr.left + rr.right) / 2, cy: (rr.top + rr.bottom) / 2 }; c.fs = parseFloat(getComputedStyle(node.parentElement).fontSize) || 16; }
        }
        chars.push(c);
      }
    }
    // lines: cluster by vertical centre
    const withR = chars.filter(c => c.r), hs = withR.map(c => c.r.b - c.r.t).sort((a, b) => a - b), med = hs.length ? hs[hs.length >> 1] : 16;
    const ys = [...new Set(withR.map(c => Math.round(c.r.cy)))].sort((a, b) => a - b), lines = [];
    for (const y of ys) { if (!lines.length || y - lines[lines.length - 1] > med * 0.6) lines.push(y); }
    withR.forEach(c => { let best = 0; for (let i = 0; i < lines.length; i++) if (Math.abs(lines[i] - c.r.cy) < Math.abs(lines[best] - c.r.cy)) best = i; c.line = best; });
    return chars;
  }

  function runsOf(chars) {
    const runs = [], n = chars.length;
    for (let i = 0; i < n; ) {
      const k = chars[i].k;
      if (k !== "E" && k !== "A") { i++; continue; }
      let last = i;
      for (let j = i + 1; j < n; ) {
        if (chars[j].u !== chars[i].u) break;
        if (chars[j].k === k) { last = j; j++; continue; }
        if (chars[j].k === "S" || chars[j].k === "N") {
          let m = j, brk = false; while (m < n && (chars[m].k === "S" || chars[m].k === "N")) { if (BREAKERS.test(chars[m].ch)) brk = true; m++; }
          if (!brk && m < n && chars[m].k === k) { last = m; j = m + 1; continue; }
        }
        break;
      }
      // "25%: 60 × 0.75 = 45": numbers on two sides of a sign and a space are two things, in the order of the Arabic line
      if (k === "E" && !chars.slice(i, last + 1).some(c => /\p{L}/u.test(c.ch)))
        for (let j = i; j < last; j++) if (chars[j].k === "N" && LATIN_PUNCT.test(chars[j].ch) && chars[j + 1].k === "S") {
          let a = j; while (a > i && chars[a].k !== "E") a--; let b = j + 1; while (b < last && chars[b].k !== "E") b++;
          runs.push({ kind: k, start: i, end: a }); i = b; j = b;
        }
      runs.push({ kind: k, start: i, end: last });
      i = last + 1;
    }
    return runs;
  }

  const text = (chars, a, b) => chars.slice(Math.max(0, a), b + 1).map(c => c.ch).join("").replace(/\s+/g, " ").trim();
  const unionRect = cs => { const r = cs.filter(c => c.r); if (!r.length) return null; const l = Math.min(...r.map(c => c.r.l)), t = Math.min(...r.map(c => c.r.t)), rr = Math.max(...r.map(c => c.r.r)), b = Math.max(...r.map(c => c.r.b)); return { x: l + scrollX, y: t + scrollY, w: rr - l, h: b - t }; };

  function auditBlock(el, nodes, issues, opts) {
    const chars = measure(nodes);
    const letters = chars.filter(c => c.k === "E" || c.k === "A");
    const nA = letters.filter(c => c.k === "A").length, nE = letters.length - nA;
    if (!nA) return;                                          // English-only text cannot show a mixed-script problem
    const full = chars.map(c => c.ch).join("");
    const dir = effectiveDir(el, full), cs = getComputedStyle(el), W = where(el);
    const add = (type, severity, a, b, extra = {}) => issues.push({ type, severity, text: text(chars, a, b), where: W, dir, rect: unionRect(chars.slice(Math.max(0, a), b + 1)) || { x: el.getBoundingClientRect().left + scrollX, y: el.getBoundingClientRect().top + scrollY, w: el.offsetWidth, h: el.offsetHeight }, ...extra });
    const mixed = nA > 0 && nE > 0;

    if (mixed) {
      const runs = runsOf(chars);
      // 1) a run must read in its own direction, 2) nothing of the other script may sit inside it
      for (const run of runs) {
        const ls = chars.slice(run.start, run.end + 1).filter(c => c.k === run.kind && c.r);
        const byLine = new Map(); ls.forEach(c => { if (!byLine.has(c.line)) byLine.set(c.line, []); byLine.get(c.line).push(c); });
        let bad = false;
        for (const [ln, cs2] of byLine) {
          for (let i = 1; i < cs2.length; i++) {
            const d = cs2[i].r.cx - cs2[i - 1].r.cx;
            if (run.kind === "E" ? d < -1 : d > 1) { bad = true; break; }
          }
          const l = Math.min(...cs2.map(c => c.r.l)), r = Math.max(...cs2.map(c => c.r.r));
          const other = chars.find((c, idx) => c.r && c.line === ln && c.k === (run.kind === "E" ? "A" : "E") && (idx < run.start || idx > run.end) && c.r.cx > l + 1 && c.r.cx < r - 1);
          if (other) add("interleaved", "error", run.start, run.end, { detail: `"${other.ch}" sits inside the run` });
        }
        if (bad) add(run.kind === "E" ? "english-reversed" : "arabic-reversed", "error", run.start, run.end);
      }
      // 3) a neutral character must stay next to one of its neighbouring runs; a Latin . , ; : ! ? must follow its English word
      const lineSpan = run => new Set(chars.slice(run.start, run.end + 1).filter(c => c.r).map(c => c.line)).size;
      const unitBox = (run, line) => { const ls = chars.slice(run.start, run.end + 1).filter(c => c.r && c.line === line); return ls.length ? { l: Math.min(...ls.map(c => c.r.l)), r: Math.max(...ls.map(c => c.r.r)) } : null; };
      chars.forEach((c, idx) => {
        if (c.k !== "N" || !c.r || !/[.,;:!?\u061F\u060C\u061B]/.test(c.ch)) return;
        if (/[()\[\]«»"'“”]/.test((chars[idx - 1] || {}).ch || "") || /[()\[\]«»"'“”]/.test((chars[idx + 1] || {}).ch || "")) return;   // clustered with a bracket / quote: mirroring decides, checked elsewhere   // only marks that belong to a word (brackets mirror, arrows float)
        if (runs.some(r => idx > r.start && idx < r.end)) return;   // a neutral INSIDE a run (the dashes of a date) travels with the run
        const prev = [...runs].reverse().find(r => r.end < idx), next = runs.find(r => r.start > idx);
        const dist = box => box ? Math.max(0, c.r.l - box.r, box.l - c.r.r) : Infinity;
        if ((prev && lineSpan(prev) > 1) || (next && lineSpan(next) > 1)) return;   // the neighbour wraps over lines
        // an isolated path or link ("F:\\Mail (2026)\\a.pdf.") is several runs on screen: the sign may touch any end of its box
        let iso = null, w = idx - 1; while (w > 0 && chars[w].k === "N" && LATIN_PUNCT.test(chars[w].ch)) w--;      // "a.pdf..."
        for (let e = (chars[w] || {}).el; e && e !== el; e = e.parentElement) if (getComputedStyle(e).direction !== dir) iso = e;
        const ic = iso ? chars.filter(x => x.r && x.line === c.line && iso.contains(x.el)) : [];
        const d = Math.min(dist(prev && unitBox(prev, c.line)), dist(next && unitBox(next, c.line)), dist(ic.length && { l: Math.min(...ic.map(x => x.r.l)), r: Math.max(...ic.map(x => x.r.r)) }));
        if (d !== Infinity && d > Math.max(c.fs * 1.6, 12)) add("punctuation-detached", "error", idx - 3, idx + 3, { detail: `"${c.ch}" is ${Math.round(d)}px away from the words it belongs to` });
        // the sign after the last English word of an Arabic line ends the ARABIC sentence: it belongs on the left of the word ("…على Vercel.").
        // In an English line it belongs on the right. It is the English's own before a closing quote, or at the end of a box that holds a
        // whole English sentence (4 words, or 2 before ? !).
        const p = chars[idx - 1], q = chars[idx + 1];
        if (!LATIN_PUNCT.test(c.ch) || !p || !p.r || p.line !== c.line || !(p.k === "E" || /[%+#]/.test(p.ch))) return;
        const left = c.r.cx < p.r.cx - 1; let box = null;
        for (let e = c.el; e && e !== el; e = e.parentElement) if (getComputedStyle(e).direction !== dir && e.contains(p.el)) box = e;
        if (dir === "rtl" && !left) {
          const n = box ? box.textContent.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length : 0;
          if (n < (/[?!]/.test(c.ch) ? 2 : 4)) add("punctuation-flipped", "error", idx - 6, idx + 1, { detail: `"${c.ch}" ends the Arabic sentence: it belongs on the left of the English word, outside its <bdi>` });
        } else if (dir === "ltr" && left && !box) add("punctuation-flipped", "error", idx - 6, idx + 1, { detail: `"${c.ch}" in an English line belongs on the right of the word` });
      });
      // 3b) a symbol glued to a word or a number stays on its side: +20 100…, -5, .NET, @name, #dev, /admin on the left, C++ C# 5+ on the right
      chars.forEach((c, idx) => {
        if (c.k !== "N" || !c.r) return;
        const p = chars[idx - 1], q = chars[idx + 1], gap = x => !x || x.k === "S" || /[()«»"“”]/.test(x.ch);
        let a = idx; while (chars[a - 1] && /[+#]/.test(chars[a - 1].ch)) a--;
        if (/[+\-.@#~\/$€£]/.test(c.ch) && q && q.k === "E" && q.r && q.line === c.line && (gap(p) || (p.k === "A" && /[@#+]/.test(c.ch)) || (p.k === "A" && c.ch === "." && !(chars[idx - 2] && chars[idx - 2].k === "A") && /[A-Z]/.test(q.ch))) && c.r.cx > q.r.cx + 1) add("symbol-flipped", /[$€£]/.test(c.ch) ? "warn" : "error", idx - 2, idx + 10, { detail: `"${c.ch}" belongs on the left of "${q.ch}"` });
        else if (/[+#%]/.test(c.ch) && chars[a - 1] && chars[a - 1].k === "E" && chars[a - 1].r && chars[a - 1].line === c.line && (gap(q) || (q.k === "N" && !/[A-Za-z0-9]/.test(q.ch))) && c.r.cx < chars[a - 1].r.cx - 1) add("symbol-flipped", c.ch === "%" ? "warn" : "error", idx - 6, idx + 1, { detail: `"${c.ch}" belongs on the right of the word it ends` });
      });
      // 4) runs of one line follow the box direction (right to left in rtl, left to right in ltr)
      const lines = [...new Set(chars.filter(c => c.r).map(c => c.line))];
      for (const ln of lines) {
        const seq = runs.map(r => ({ r, b: unitBox(r, ln) })).filter(u => u.b);
        for (let i = 1; i < seq.length; i++) {
          if (seq[i].r.kind === seq[i - 1].r.kind) continue;
          if (lineSpan(seq[i].r) > 1 || lineSpan(seq[i - 1].r) > 1) continue;      // a wrapped run: reading continues on the next line, nothing to compare
          const a = (seq[i - 1].b.l + seq[i - 1].b.r) / 2, b = (seq[i].b.l + seq[i].b.r) / 2;
          // the direction that governs two neighbours is the one of the closest element holding both (an English box inside an Arabic paragraph is its own region)
          let ca = chars[seq[i - 1].r.start].el; while (ca && !ca.contains(chars[seq[i].r.start].el)) ca = ca.parentElement;
          const d2 = ca ? getComputedStyle(ca).direction : dir;
          if (d2 === "rtl" ? b > a + 1 : b < a - 1) { add("run-order", "error", seq[i - 1].r.start, seq[i].r.end, { detail: "two neighbouring runs are laid out against the box direction" }); break; }
        }
      }
    }
    // 5) the box itself: its direction and alignment must agree with what is written in it
    const words = full.split(/\s+/).filter(w => /[A-Za-z\u0600-\u06FF]/.test(w)).length;
    if (dir === "ltr" && nA >= 4 && nA / (nA + nE) >= 0.3) add("arabic-in-ltr-box", "warn", 0, full.length, { detail: `${Math.round(100 * nA / (nA + nE))}% Arabic in a left-to-right box: it reads backwards for an Arabic reader` });
    if (dir === "rtl" && nA === 0 && words >= 3 && nE >= 10) add("english-in-rtl-box", "warn", 0, full.length, { detail: "English sentence in a right-to-left box: its punctuation lands on the wrong side" });
    const ta = cs.textAlign, eff = ta === "start" ? (dir === "rtl" ? "right" : "left") : ta === "end" ? (dir === "rtl" ? "left" : "right") : ta;
    if (words >= 3 && ((dir === "rtl" && eff === "left") || (dir === "ltr" && eff === "right"))) add("alignment-contradicts-direction", "warn", 0, full.length, { detail: `direction ${dir} but text-align ${ta}` });
  }

  // ===================================================================================================================
  // DIRECTION AND SIDE: which way each text reads, where it is aligned, and on which side of a chat it sits.
  // ===================================================================================================================
  const D_LINK = /https?:\/\/\S+|www\.\S+|\S+@\S+\.\S+|`[^`]*`/gi, D_AR = /[\u0620-\u064A\u066E-\u06D3\u06FA-\u06FF]/;
  const D_START = /(?:^|[.!?]\s+)(?:The|This|That|These|Those|Is|Are|Was|Do|Does|Did|Can|Could|Will|Would|What|Which|Who|Where|When|Why|How|It|We|You|They|He|She|My|Your|If|In|On|At|For|And|But|Please|There)(?![\p{L}'’])/gu;
  /** what the text says: {dir, sure}. Same rule as engine/bidi-dir.js; `sure` is false in the grey zone, where two sensible rules could disagree */
  function expectDir(text) {
    const t = String(text ?? "").replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "").replace(D_LINK, " "), first = (t.match(/\p{L}/u) || [])[0];
    if (!first) return { dir: null, sure: false };
    const ar = (t.match(/[\u0620-\u064A\u066E-\u06D3\u06FA-\u06FF][\u0620-\u06FF]*/g) || []).length;
    const en = (t.match(/(?<![\p{L}\d])\p{Ll}[\p{L}'’]*/gu) || []).filter(w => !D_AR.test(w)).length + (t.trim().match(D_START) || []).length, share = ar / (ar + en || 1);
    if (D_AR.test(first)) return { dir: "rtl", sure: share >= 0.3 };
    return { dir: ar && share >= 0.4 ? "rtl" : "ltr", sure: share >= 0.5 || share <= 0.2 };
  }
  function expectChatDir(texts, fallback) {
    const d = texts.map(t => expectDir(t)).filter(x => x.dir);
    return d.some(x => x.dir === "rtl") ? "rtl" : d.length ? "ltr" : fallback;
  }
  const words = t => (String(t).match(/[\p{L}\d][\p{L}\p{M}\d'’.-]*/gu) || []).length;
  const visible = el => { const r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.opacity !== "0"; };
  const alignOf = (cs, dir) => { const t = cs.textAlign.replace("-webkit-", ""); return t === "start" || t === "justify" ? (dir === "rtl" ? "right" : "left") : t === "end" ? (dir === "rtl" ? "left" : "right") : t; };
  const sideOf = dir => dir === "rtl" ? "right" : "left";
  const lang = dir => dir === "rtl" ? "Arabic" : "English";
  const rectOf = el => { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
  const push = (issues, type, severity, el, t, detail, dir) => issues.push({ type, severity, text: String(t).replace(/\s+/g, " ").trim().slice(0, 90), where: where(el), dir: dir || getComputedStyle(el).direction, rect: rectOf(el), detail });

  /** direction and alignment of one block of text against its own language */
  function checkText(el, text, issues, names, minWords, severity) {
    const e = expectDir(text), n = words(text);
    if (!e.sure || n < minWords) return;
    // the element that really holds the words (<p><bdi dir=ltr>whole sentence</bdi></p>) decides the word order; the block decides the side
    let holder = el; while (holder.children.length === 1 && holder.children[0].textContent.trim() === holder.textContent.trim()) holder = holder.children[0];
    const hd = effectiveDir(holder, holder.textContent), bd = effectiveDir(el, text), al = alignOf(getComputedStyle(el), bd);
    if (hd !== e.dir) push(issues, names[0], severity, el, text, `${lang(e.dir)} text in a ${hd} box: set dir="${e.dir}" on it (from the text, not from the page)`, hd);
    else if (al !== sideOf(e.dir) && !(names[2] && al === "center")) push(issues, names[1], severity, el, text, `${lang(e.dir)} text aligned ${al}, it belongs on the ${sideOf(e.dir)}: use text-align:start with dir="${e.dir}"`, bd);
  }

  // ---- input fields: the text in them (or the placeholder while empty) decides ----
  const TEXT_IN = "textarea,input:not([type]),input[type=text],input[type=search],[contenteditable='']:not([data-bidi-skip]),[contenteditable=true],[contenteditable=plaintext-only]";
  const TECH_IN = "input[type=email],input[type=url],input[type=tel]";
  function checkInputs(root, issues) {
    let n = 0;
    for (const el of root.querySelectorAll(TEXT_IN + "," + TECH_IN)) {
      if (!visible(el) || el.closest("[data-bidi-skip]") || el.readOnly || el.disabled) continue;
      n++;
      const v = "value" in el ? el.value : el.textContent, text = v || el.getAttribute("placeholder") || el.getAttribute("data-placeholder") || "";
      const cs = getComputedStyle(el), dir = cs.direction, name = v ? "typed text" : "placeholder";
      if (el.matches(TECH_IN)) { if (v && /[A-Za-z0-9]/.test(v) && dir === "rtl" && /[\s@+().:/-]/.test(v)) push(issues, "input-direction", "error", el, text, "an email / link / phone must read left to right: dir=\"ltr\" while it has a value"); continue; }
      const e = expectDir(text);
      if (!e.sure) continue;
      if (dir !== e.dir) push(issues, "input-direction", "error", el, text, `${lang(e.dir)} ${name} in a ${dir} field: its dir must follow what is typed`);
      else if (![sideOf(e.dir), "center"].includes(alignOf(cs, dir))) push(issues, "input-alignment", "error", el, text, `${lang(e.dir)} ${name} aligned ${alignOf(cs, dir)}: use text-align:start`);
    }
    return n;
  }

  // ---- chats ----
  const tokensOf = el => { const c = typeof el.className === "string" ? el.className : ""; const d = el.dataset || {}; return (c + " " + ["role", "from", "sender", "author", "messageAuthorRole", "type"].map(k => d[k] || "").join(" ")).split(/[\s_\-:/]+|(?<=[a-z])(?=[A-Z])/).map(x => x.toLowerCase()).filter(Boolean); };
  const T_USER = new Set(["user", "visitor", "me", "mine", "own", "self", "sent", "outgoing", "customer", "client", "human"]);
  const T_US = new Set(["bot", "assistant", "ai", "agent", "admin", "support", "reply", "received", "incoming", "them", "model", "owner", "staff"]);
  const T_MSG = new Set(["msg", "message", "messages", "msgs", "bubble", "chat", "conversation", "thread", "log"]);
  const norm = s => String(s).replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, "").replace(/\s+/g, " ").trim();
  /** [{root, msgs:[{el, who, text}]}] : from texts the test itself sent, from selectors, from data-bidi-from, or from the usual class names */
  function findChats(root, opts) {
    const c = opts.chat || {}, out = [];
    const group = (msgs, box) => { if (msgs.length) out.push({ root: box, msgs }); };
    const lca = els => { let a = els[0].parentElement; while (a && !els.every(e => a.contains(e))) a = a.parentElement; return a; };
    if (c.userTexts) {                                                   // the test knows exactly what it sent: no markup needed
      const find = t => { const k = norm(t); let best = null; for (const el of root.querySelectorAll("*")) if (!el.closest(TEXT_IN + ",script,style") && visible(el) && norm(el.textContent).includes(k) && (!best || best.contains(el))) best = el; return best; };
      const seeds = c.userTexts.map(t => ({ who: "user", text: t, leaf: find(t) })), missing = seeds.filter(s => !s.leaf);
      if (missing.length) return { missing: missing.map(m => m.text), chats: [] };
      // a message's row: climb until the parent holds anything else that was said
      const leaves = seeds.map(s => s.leaf), box = leaves.length > 1 ? lca(leaves) : leaves[0].parentElement;
      const row = leaf => { let r = leaf; while (r.parentElement && r.parentElement !== box) r = r.parentElement; return r; };
      const msgs = seeds.map(s => ({ who: "user", el: row(s.leaf), text: s.text }));
      // everything said around them is ours; wrappers that hold a user message and a reply together (one "turn") are opened
      const ours = [];
      const walk = p => { for (const k of p.children) { if (!visible(k) || msgs.some(m => m.el === k || m.el.contains(k))) continue; if (msgs.some(m => k.contains(m.el))) walk(k); else if (words(k.innerText || "") >= 2) ours.push({ who: "us", el: k, text: k.innerText }); } };
      for (const m of msgs) { const p = m.el, leaf = seeds.find(s => p.contains(s.leaf)).leaf; if (norm(p.textContent).length > norm(m.text).length * 2 && p.children.length > 1) { let q = leaf; while (q.parentElement !== p) q = q.parentElement; m.el = q; } }
      walk(box);
      group([...msgs, ...ours], box);
      return { missing: [], chats: out };
    }
    let msgs = [];
    if (c.userSel || c.usSel) for (const [sel, who] of [[c.userSel, "user"], [c.usSel, "us"]]) { if (sel) root.querySelectorAll(sel).forEach(el => msgs.push({ el, who, text: el.innerText })); }
    else {
      root.querySelectorAll("[data-bidi-from]").forEach(el => msgs.push({ el, who: el.dataset.bidiFrom === "user" ? "user" : "us", text: el.innerText }));
      const marked = msgs.slice(), guess = [];
      for (const el of root.querySelectorAll("div,li,p,article,section,span")) {
        const k = tokensOf(el), u = k.some(x => T_USER.has(x)), a = k.some(x => T_US.has(x));
        if (u === a || !(k.some(x => T_MSG.has(x)) || (el.parentElement && (el.parentElement.closest("[role=log]") === el.parentElement || tokensOf(el.parentElement).some(x => T_MSG.has(x)))))) continue;
        if (k.some(x => /^(avatar|icon|name|menu|btn|button|input|list|count|badge|time|typing)$/.test(x)) || el.closest("nav,header,button,a,form")) continue;
        if (!norm(el.innerText || "") || [...marked, ...guess].some(m => m.el.contains(el) || el.contains(m.el))) continue;
        guess.push({ el, who: u ? "user" : "us", text: el.innerText });
      }
      if (guess.length > 1) msgs.push(...guess);
    }
    msgs = msgs.filter(m => visible(m.el));
    const by = new Map();
    for (const m of msgs) { const k = m.el.closest("[data-bidi-chat],[role=log]") || (c.root && m.el.closest(c.root)) || m.el.parentElement; if (!by.has(k)) by.set(k, []); by.get(k).push(m); }
    // rows that each have a wrapper of their own belong to one list
    if (by.size > 1 && [...by.values()].every(v => v.length === 1)) { const all = [...by.values()].flat(); group(all, lca(all.map(m => m.el))); }
    else by.forEach((v, k) => group(v, k));
    return { missing: [], chats: out };
  }
  const painted = (el, cs = getComputedStyle(el)) => { const bg = cs.backgroundColor.match(/[\d.]+/g) || []; return cs.backgroundImage !== "none" || (bg.length === 3 || (bg.length === 4 && +bg[3] > 0.02)) || ["Left", "Right"].some(s => parseFloat(cs[`border${s}Width`]) > 0 && cs[`border${s}Style`] !== "none"); };
  /** what the eye sees of a message: its bubble, picture and words, not the invisible full-width row around them */
  function seenBox(el, boxW) {
    let l = Infinity, r = -Infinity; const add = b => { if (b.width > 0 && b.height > 0) { l = Math.min(l, b.left); r = Math.max(r, b.right); } }, range = document.createRange();
    for (const k of [el, ...el.querySelectorAll("*")]) {
      const b = k.getBoundingClientRect(); if (!b.width || getComputedStyle(k).visibility === "hidden") continue;
      if (/^(img|svg|canvas|video)$/i.test(k.tagName) || (painted(k) && !(k === el && b.width > boxW * 0.92))) add(b);
      for (const n of k.childNodes) if (n.nodeType === 3 && n.nodeValue.trim()) { range.selectNodeContents(n); [...range.getClientRects()].forEach(add); }
    }
    return l < r ? { l, r } : null;
  }
  function checkChat(chat, issues, opts) {
    const box = chat.root, cs = getComputedStyle(box), br = box.getBoundingClientRect(), L = br.left + parseFloat(cs.paddingLeft), R = br.left + box.clientWidth + parseFloat(cs.borderLeftWidth) - parseFloat(cs.paddingRight);
    const users = chat.msgs.filter(m => m.who === "user"), page = document.documentElement.lang ? (/^ar/i.test(document.documentElement.lang) ? "rtl" : "ltr") : getComputedStyle(document.documentElement).direction;
    const conv = expectChatDir(users.map(m => m.text), (opts.chat && opts.chat.dir) || page), userSide = sideOf(conv), usSide = userSide === "right" ? "left" : "right";
    let unclear = 0;
    for (const m of chat.msgs) {
      const b = seenBox(m.el, R - L); if (!b) continue;
      const gl = b.l - L, gr = R - b.r, side = Math.abs(gl - gr) < 8 ? null : gl < gr ? "left" : "right", want = m.who === "user" ? userSide : usSide;
      if (!side) { unclear++; m.unclear = true; }
      else if (side !== want) push(issues, m.who === "user" ? "chat-user-side" : "chat-reply-side", "error", m.el, m.text, `${lang(conv)} conversation: ${m.who === "user" ? "the user's messages go" : "our replies go"} on the ${want}, this one is on the ${side}`, conv);
      // each bubble's text by its own language
      const inner = new Map([...collect(m.el)].map(([k, v]) => [m.el.contains(k) ? k : m.el, v]));
      for (const [k, nodes] of inner) {
        if (k.closest("time,small,button") || tokensOf(k).some(x => /^(time|meta|name|status|avatar|label|date)$/.test(x))) continue;
        checkText(k, nodes.map(n => n.nodeValue).join(""), issues, ["chat-text-direction", "chat-text-alignment"], 2, "error");
      }
    }
    if (users.some(m => m.unclear) && R - L > 200) push(issues, "chat-side-unclear", "warn", box, users.find(m => m.unclear).text, "a user message has no clear side (it fills the row or is centred): give the bubble width:fit-content and max-width:85%");
    return { dir: conv, messages: chat.msgs.length, user: users.length, us: chat.msgs.length - users.length, unclear };
  }

  // ---- the page: its language and its direction, order of the menu, nothing pushed off screen ----
  function checkPage(issues) {
    const h = document.documentElement, dir = getComputedStyle(document.body).direction, l = (h.lang || "").toLowerCase();
    if (l && /^(ar|fa|ur|he)\b/.test(l) !== (dir === "rtl")) push(issues, "page-direction", "error", document.body, `<html lang="${h.lang}">`, `the page says lang="${h.lang}" but lays out ${dir}: set lang and dir together, in every page and when the language is switched`);
    if (h.scrollWidth > innerWidth + 2 && getComputedStyle(h).overflowX !== "hidden") push(issues, "page-overflow-x", "warn", document.body, document.title, `the page is ${h.scrollWidth - innerWidth}px wider than the screen (often a menu placed with left/right instead of inset-inline-start/end)`);
    for (const nav of document.querySelectorAll("nav,[role=navigation]")) {
      const a = [...nav.querySelectorAll("a")].filter(visible).map(x => x.getBoundingClientRect()); if (a.length < 3 || a.some(r => Math.abs(r.top - a[0].top) > 6)) continue;
      const d = getComputedStyle(nav).direction, against = a.every((r, i) => !i || (d === "rtl" ? r.left > a[i - 1].left : r.left < a[i - 1].left));
      if (against) push(issues, "menu-order-reversed", "warn", nav, nav.innerText, `a ${d} menu whose first link is at the far end: no row-reverse, let the direction order it`);
    }
  }
  function sideChecks(root, opts, issues, blocks) {
    const found = findChats(root, opts), inChat = el => found.chats.some(c => c.msgs.some(m => m.el.contains(el) || el.contains(m.el)));
    found.missing.forEach(t => push(issues, "chat-message-not-found", "error", document.body, t, "the test sent this message but it is not on the page: check chat.open / chat.input / chat.send in bidi.config.json"));
    const chats = found.chats.map(c => checkChat(c, issues, opts));
    const PROSE_SKIP = "td,th,button,nav,a,label,[role=button],[role=tab],[role=menuitem],[role=option],[contenteditable]";
    for (const [el, nodes] of blocks) {
      if (inChat(el) || el.closest(PROSE_SKIP)) continue;
      const t = nodes.map(n => n.nodeValue).join(""); if (/flex|grid/.test(getComputedStyle(el).display) && el.children.length) continue;
      checkText(el, t, issues, ["paragraph-direction", "paragraph-alignment", true], 6, "error");
    }
    const inputs = checkInputs(root, issues);
    if (root === document.body) checkPage(issues);
    const RE_CHAT = /(^|[^a-z])(chat|chatbot|messenger|livechat)([^a-z]|$)|شات|دردش|محادث/i;
    const chatLike = [...document.querySelectorAll("[data-bidi-chat],[role=log],button,[role=button],div[id],div[class],section[id],form[class]")].some(el => el.matches("[data-bidi-chat],[role=log]") || RE_CHAT.test(`${el.id} ${typeof el.className === "string" ? el.className : ""} ${el.getAttribute("aria-label") || ""}`));
    return { chats, inputs, chatLike };
  }

  function bidiAudit(opts = {}) {
    const root = opts.root || document.body, issues = [], blocks = collect(root);
    let audited = 0;
    for (const [el, nodes] of blocks) {
      const t = nodes.map(n => n.nodeValue).join("");
      if (!/\p{Script=Arabic}/u.test(t)) continue;           // English-only text cannot show a mixed-script problem
      const n0 = issues.length;
      try { auditBlock(el, nodes, issues, opts); audited++; } catch (e) { issues.push({ type: "audit-error", severity: "error", text: String(e && e.message || e), where: where(el) }); }
      // the same offender is reported once per type
      const seen = new Set(); for (let i = issues.length - 1; i >= n0; i--) { const k = issues[i].type + "|" + issues[i].text; if (seen.has(k)) issues.splice(i, 1); else seen.add(k); }
    }
    let side = { chats: [], inputs: 0, chatLike: false };
    try { side = sideChecks(root, opts, issues, blocks); } catch (e) { issues.push({ type: "audit-error", severity: "error", text: String(e && e.stack || e).slice(0, 300), where: "sideChecks" }); }
    return { url: location.href, width: innerWidth, blocks: blocks.size, audited, ...side, issues };
  }
  bidiAudit.mark = issues => {
    document.querySelectorAll("[data-bidi-mark]").forEach(e => e.remove());
    issues.forEach((it, i) => { if (!it.rect) return; const d = document.createElement("div"); d.dataset.bidiMark = "1";
      d.style.cssText = `position:absolute;z-index:2147483647;pointer-events:none;border:2px solid ${it.severity === "error" ? "#ff2d55" : "#ff9f0a"};left:${it.rect.x - 3}px;top:${it.rect.y - 3}px;width:${it.rect.w + 6}px;height:${it.rect.h + 6}px;border-radius:4px`;
      const l = document.createElement("span"); l.textContent = i + 1; l.style.cssText = "position:absolute;top:-14px;left:0;background:#ff2d55;color:#fff;font:700 11px/1 sans-serif;padding:2px 4px;border-radius:3px;direction:ltr";
      d.append(l); document.body.append(d); });
  };
  bidiAudit.inputs = () => { const issues = []; checkInputs(document.body, issues); return issues; };
  bidiAudit.expectDir = expectDir; bidiAudit.expectChatDir = expectChatDir; bidiAudit.TEXT_IN = TEXT_IN; bidiAudit.TECH_IN = TECH_IN;
  window.bidiAudit = bidiAudit;
})();
