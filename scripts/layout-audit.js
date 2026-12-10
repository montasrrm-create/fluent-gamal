// FluentVibes layout + bidi audit. Paste into a rendered page (or eval it in an iframe per page) — returns what looks wrong on screen:
// arabic-in-ltr, pushed-apart (English and its Arabic partner at opposite ends of a row), latin-punct, split-isolate.
// Known OK: split-isolate inside .formula (LTR by design), pushed-apart for list rows with a level/time at the end.
(async () => {
  await new Promise(r => setTimeout(r, 1200));
  const AR = /[؀-ۿ]/, LAT = /[A-Za-z]/;
  const vis = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"; };
  const firstStrong = s => { const m = s.match(/[A-Za-z؀-ۿ]/); return m ? (AR.test(m[0]) ? "ar" : "en") : ""; };
  const name = el => el.tagName.toLowerCase() + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : "");
  const out = [];
  const blocks = [...document.querySelectorAll("#main *, .focusbar *, .review-btns *, .topbar *")].filter(vis);
  for (const el of blocks) {
    const cs = getComputedStyle(el);
    // 1) Arabic-led text inside an LTR box aligned to the left (outside formulas, which isolate their Arabic)
    if (/block|list-item|flex|grid/.test(cs.display) && !el.closest(".formula,[data-nobidi]")) {
      const own = [...el.childNodes].filter(n => n.nodeType === 3 || (n.nodeType === 1 && /inline/.test(getComputedStyle(n).display))).map(n => n.textContent).join("").trim();
      if (own && firstStrong(own) === "ar" && cs.direction === "ltr" && !/right|end|center/.test(cs.textAlign))
        out.push({k: "arabic-in-ltr", el: name(el), t: own.slice(0, 60)});
    }
    // 2) a row where English and its Arabic partner are pushed to opposite ends
    if (/flex|grid/.test(cs.display) && !/column/.test(cs.flexDirection)) {
      const kids = [...el.children].filter(vis).filter(k => (k.innerText || "").trim());
      for (let i = 0; i + 1 < kids.length; i++) {
        const a = kids[i], b = kids[i + 1], ta = a.innerText.trim(), tb = b.innerText.trim();
        const la = firstStrong(ta), lb = firstStrong(tb);
        if (!la || !lb || la === lb) continue;
        const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        if (Math.abs(ra.top - rb.top) > ra.height) continue;            // not on the same line
        const gap = Math.max(ra.left, rb.left) - Math.min(ra.right, rb.right);
        const W = el.getBoundingClientRect().width;
        if (gap > 60 && gap > W * 0.2) out.push({k: "pushed-apart", el: name(el), gap: Math.round(gap), t: (ta + " | " + tb).slice(0, 80)});
      }
    }
    // 3) Latin , ; ? right after an Arabic word as it renders
    if (!el.children.length) {
      const t = el.innerText || "";
      if (/[؀-ۿ]\s?[?,;](?![A-Za-z0-9])/.test(t)) out.push({k: "latin-punct", el: name(el), t: t.slice(0, 80)});
    }
  }
  // 4) two English isolates side by side (word order flips in RTL)
  document.querySelectorAll("#main bdi").forEach(b => { let n = b.nextSibling; while (n && n.nodeType === 3 && !n.textContent.trim()) n = n.nextSibling; if (n && n.nodeName === "BDI") out.push({k: "split-isolate", t: (b.textContent + " " + n.textContent).slice(0, 60)}); });
  const seen = new Set();
  return JSON.stringify({page: location.pathname + location.search, n: out.length, items: out.filter(x => { const s = x.k + x.el + x.t; if (seen.has(s)) return false; seen.add(s); return true; }).slice(0, 25)});
})()
