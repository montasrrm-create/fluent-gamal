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
  const RE_AR = /\p{Script=Arabic}/u, RE_L = /\p{L}/u, RE_EN = /[A-Za-z\u00C0-\u00D6\u00D8-\u00F6\u00F8-\u024F0-9]/, RE_SP = /\s/;
  const cls = ch => RE_EN.test(ch) ? "E" : (RE_AR.test(ch) && RE_L.test(ch)) || /[\u0660-\u0669]/.test(ch) ? "A" : RE_SP.test(ch) ? "S" : "N";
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
          const gap = chars.slice(j, m).map(c => c.ch).join(""), figure = m < n && /\d/.test(chars[m].ch);
          if (k === "E" && figure && (/[:;,]\s/.test(gap) || (gap.includes("=") && /[\d%]/.test(chars[last].ch)))) brk = true;   // "vesting: 4 سنين", "50,000 = 5,000 دولار": the figure goes with the Arabic
          if (!brk && m < n && chars[m].k === k) { last = m; j = m + 1; continue; }
        }
        break;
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
        const digit = chars[idx - 1];
        if (c.ch === "%" && c.r && digit && /\d/.test(digit.ch) && digit.r && digit.line === c.line && c.r.cx < digit.r.cx) add("percent-flipped", "error", idx - 6, idx + 1, { detail: '"%" shows on the left of its number' });
        if (c.k !== "N" || !c.r || !/[.,;:!?\u061F\u060C\u061B]/.test(c.ch)) return;
        if (/[()\[\]«»"'“”]/.test((chars[idx - 1] || {}).ch || "") || /[()\[\]«»"'“”]/.test((chars[idx + 1] || {}).ch || "")) return;   // clustered with a bracket / quote: mirroring decides, checked elsewhere   // only marks that belong to a word (brackets mirror, arrows float)
        if (runs.some(r => idx > r.start && idx < r.end)) return;   // a neutral INSIDE a run (the dashes of a date) travels with the run
        const prev = [...runs].reverse().find(r => r.end < idx), next = runs.find(r => r.start > idx);
        const dist = box => box ? Math.max(0, c.r.l - box.r, box.l - c.r.r) : Infinity;
        if ((prev && lineSpan(prev) > 1) || (next && lineSpan(next) > 1)) return;   // the neighbour wraps over lines
        const isolate = prev && chars[prev.end].el.closest("bdi");             // the mark sits beside the whole isolated piece, not beside its last word
        const beside = isolate ? Math.min(...[...isolate.getClientRects()].filter(r => c.r.cy > r.top && c.r.cy < r.bottom).map(r => dist({ l: r.left, r: r.right }))) : Infinity;
        const d = Math.min(beside, dist(prev && unitBox(prev, c.line)), dist(next && unitBox(next, c.line)));
        if (d !== Infinity && d > Math.max(c.fs * 1.6, 12)) add("punctuation-detached", "error", idx - 3, idx + 3, { detail: `"${c.ch}" is ${Math.round(d)}px away from the words it belongs to` });
        const p = chars[idx - 1], q = chars[idx + 1];
        // . : , ; belong to the sentence: in a right-to-left line they show on the left of the English word they follow
        const nextLetter = chars.slice(idx + 1).find(x => x.k === "A" || x.k === "E");
        if (/[.,;:]/.test(c.ch) && p && p.k === "E" && p.r && p.line === c.line && (!q || q.k === "S") && (!nextLetter || nextLetter.k === "A")
          && getComputedStyle(c.el.closest("bdi") ? c.el.closest("bdi").parentElement : c.el).direction === "rtl" && c.r.cx > p.r.cx + 1
          && !/(?:\betc|[A-Za-z]\.[A-Za-z]|[.…])$/.test(chars.slice(Math.max(0, idx - 4), idx).map(x => x.ch).join("")))
          add("punctuation-flipped", "error", idx - 6, idx + 1, { detail: `"${c.ch}" shows on the right of the English word it follows, inside an Arabic line` });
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

  function bidiAudit(opts = {}) {
    const root = opts.root || document.body, issues = [], blocks = collect(root);
    let audited = 0;
    for (const [el, nodes] of blocks) {
      const t = nodes.map(n => n.nodeValue).join("");
      if (!/\p{Script=Arabic}/u.test(t)) continue;           // English-only text cannot show a mixed-script problem
      const n0 = issues.length;
      try { auditBlock(el, nodes, issues, opts); audited++; } catch (e) { issues.push({ type: "audit-error", severity: "warn", text: String(e && e.message || e), where: where(el) }); }
      // the same offender is reported once per type
      const seen = new Set(); for (let i = issues.length - 1; i >= n0; i--) { const k = issues[i].type + "|" + issues[i].text; if (seen.has(k)) issues.splice(i, 1); else seen.add(k); }
    }
    return { url: location.href, width: innerWidth, blocks: blocks.size, audited, issues };
  }
  bidiAudit.mark = issues => {
    document.querySelectorAll("[data-bidi-mark]").forEach(e => e.remove());
    issues.forEach((it, i) => { if (!it.rect) return; const d = document.createElement("div"); d.dataset.bidiMark = "1";
      d.style.cssText = `position:absolute;z-index:2147483647;pointer-events:none;border:2px solid ${it.severity === "error" ? "#ff2d55" : "#ff9f0a"};left:${it.rect.x - 3}px;top:${it.rect.y - 3}px;width:${it.rect.w + 6}px;height:${it.rect.h + 6}px;border-radius:4px`;
      const l = document.createElement("span"); l.textContent = i + 1; l.style.cssText = "position:absolute;top:-14px;left:0;background:#ff2d55;color:#fff;font:700 11px/1 sans-serif;padding:2px 4px;border-radius:3px;direction:ltr";
      d.append(l); document.body.append(d); });
  };
  window.bidiAudit = bidiAudit;
})();
