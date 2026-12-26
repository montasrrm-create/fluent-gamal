// آخر تحديث: 2026-12-25
/* eslint-disable complexity -- the check runs INSIDE the page through page.evaluate, so it has to be one self-contained function */
// The layout check: runs INSIDE the page (page.evaluate(layoutProblems)) and lists everything a person would see as broken:
//   overlap  : text, icons or boxes drawn on top of each other
//   covered  : something you can tap or read hidden under another element (a bar that can't be scrolled away, a toast,
//              a popover on top of the word that opened it)
//   cramped  : text touching the side of its card/button, or the side of the screen
//   touching : two boxes, or an icon and its text, with no space between them
//   unbalanced: a grid with more columns than things in it (one side of the card stays empty)
// Something that overlaps on purpose (a count badge on an icon) says so: data-overlap on it or on a parent.
// Used by tests/e2e/layout-overlap.spec.ts (with the normal tests) and scripts/audit-bidi.mjs --check layout (every
// screen of every lesson, at 4 widths). The rules and the layers are explained in docs/decisions/0008-layout-system.md.

export async function layoutProblems(): Promise<string[]> {
  const SIDE = 6, END = 2, SCREEN = 10, GAP = 3, out = new Set<string>();
  const W = document.documentElement.clientWidth, H = innerHeight, scroller = document.scrollingElement ?? document.documentElement;
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const css = (e: Element) => getComputedStyle(e);
  const shown = (e: Element) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
  const meant = (e: Element | null) => !!e?.closest("[data-overlap]");
  const name = (e: Element | null) => {
    if (!e) return "?";
    const src = e.closest<HTMLElement>("[data-src]")?.dataset["src"] ?? "?";
    const text = (e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40) || e.getAttribute("aria-label") || "";
    return `${src} <${e.tagName.toLowerCase()}> "${text}"`;
  };
  /** the fixed or sticky element this one lives in (a bar, a sheet, a toast), or null for the page itself */
  const layer = (e: Element): Element | null => {
    for (let x: Element | null = e; x && x !== document.body; x = x.parentElement) if (/fixed|sticky/.test(css(x).position)) return x;
    return null;
  };
  const clear = (c: string) => !c || c === "transparent" || /rgba\(.*,\s*0\)$/.test(c);
  /** something drawn as a box: a background, a border or a shadow (an inline highlight on a word is not) */
  const boxy = (e: Element) => {
    if (e === document.body || e === document.documentElement) return false;
    const s = css(e);
    if (s.display === "inline" || s.display === "contents") return false;
    // one line on one side (an underlined blank, the bar beside a quote) is a mark, not a box
    const sides = ["top", "right", "bottom", "left"].filter(k => parseFloat(s.getPropertyValue(`border-${k}-width`)) > 0 && !clear(s.getPropertyValue(`border-${k}-color`))).length;
    return !clear(s.backgroundColor) || s.backgroundImage !== "none" || sides >= 2 || s.boxShadow !== "none";
  };
  const scrollsSideways = (e: Element) => { for (let x: Element | null = e; x && x !== document.body; x = x.parentElement) if (/auto|scroll/.test(css(x).overflowX)) return true; return false; };
  const cut = (a: DOMRect, b: DOMRect) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2;
  const related = (a: Element, b: Element) => a === b || a.contains(b) || b.contains(a);

  // the text on the page, line by line
  type Run = { el: Element; lines: DOMRect[]; layer: Element | null };
  const runs: Run[] = [];
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) {
    const el = n.parentElement;
    if (!n.data.trim() || !el || el.closest("script,style,noscript,svg,[data-layout-mark]") || !shown(el)) continue;
    const r = document.createRange();
    r.selectNodeContents(n);
    const lines = [...r.getClientRects()].filter(x => x.width > 1 && x.height > 1);
    let tiny = false;                                                    // read by screen readers only (1px clip)
    for (let x: Element | null = el, i = 0; x && i < 5; x = x.parentElement, i++) { const b = x.getBoundingClientRect(); if (b.width <= 2 || b.height <= 2) tiny = true; }
    if (lines.length && !tiny) runs.push({ el, lines, layer: layer(el) });
  }
  const icons = [...document.querySelectorAll("svg, img")].filter(e => !e.parentElement?.closest("svg") && shown(e)).map(e => ({ el: e, r: e.getBoundingClientRect(), layer: layer(e) })).filter(i => i.r.width > 4);
  const boxes = [...document.body.querySelectorAll("*")].filter(e => boxy(e) && shown(e) && !e.closest("[data-layout-mark]")).map(e => ({ el: e, r: e.getBoundingClientRect(), layer: layer(e) })).filter(b => b.r.width > 8 && b.r.height > 8);

  // 1. text on text, icon on text (the same layer: a bar over the page is checked in 4)
  const items = [...runs.flatMap(u => u.lines.map(r => ({ el: u.el, r, layer: u.layer, text: true }))), ...icons.map(i => ({ ...i, text: false }))].sort((a, b) => a.r.top - b.r.top);
  for (let i = 0; i < items.length; i++) {
    const a = items[i]!;
    for (let j = i + 1; j < items.length && items[j]!.r.top < a.r.bottom; j++) {
      const b = items[j]!;
      if (a.layer !== b.layer || related(a.el, b.el) || meant(a.el) || meant(b.el)) continue;
      if (cut(a.r, b.r)) { out.add(`overlap: ${name(a.el)} is drawn over ${name(b.el)}`); continue; }
      const sameRow = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > Math.min(a.r.height, b.r.height) / 2;
      const gap = Math.max(a.r.left, b.r.left) - Math.min(a.r.right, b.r.right);
      if (a.text !== b.text && sameRow && gap > -1 && gap < GAP - 1) out.add(`touching: the icon and the text "${(a.text ? a : b).el.textContent?.trim().slice(0, 30)}" have no space between them (${name((a.text ? b : a).el)})`);
    }
  }
  // 2. text against the side of its box and of the screen
  for (const u of runs) {
    const s = css(u.el), clipped = s.textOverflow === "ellipsis" || /-webkit-box/.test(s.display);
    let box: Element | null = u.el;
    while (box && !boxy(box)) box = box.parentElement;
    const all = u.lines.reduce((a, r) => ({ left: Math.min(a.left, r.left), right: Math.max(a.right, r.right), top: Math.min(a.top, r.top), bottom: Math.max(a.bottom, r.bottom) }), { left: 1e9, right: -1e9, top: 1e9, bottom: -1e9 });
    if (box && !clipped && !meant(u.el)) {
      const b = box.getBoundingClientRect(), bs = css(box), sideways = /auto|scroll/.test(bs.overflowX), down = /auto|scroll/.test(bs.overflowY);
      const inner = { left: b.left + parseFloat(bs.borderLeftWidth), right: b.right - parseFloat(bs.borderRightWidth), top: b.top + parseFloat(bs.borderTopWidth), bottom: b.bottom - parseFloat(bs.borderBottomWidth) };
      const side = Math.min(all.left - inner.left, inner.right - all.right), end = Math.min(all.top - inner.top, inner.bottom - all.bottom);
      if (!sideways && side < SIDE) out.add(`cramped: "${u.el.textContent?.trim().slice(0, 40)}" is ${Math.round(side)}px from the side of its box ${name(box)}`);
      else if (!down && end < END) out.add(`cramped: "${u.el.textContent?.trim().slice(0, 40)}" is ${Math.round(end)}px from the top/bottom of its box ${name(box)}`);
    }
    if (!scrollsSideways(u.el) && !meant(u.el) && (all.left < SCREEN || all.right > W - SCREEN)) out.add(`cramped: "${u.el.textContent?.trim().slice(0, 40)}" is ${Math.round(Math.min(all.left, W - all.right))}px from the side of the screen (${name(u.el)})`);
  }
  // 3. boxes: on top of each other, glued together, or against the side of the screen
  for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i]!;
    const onBar = !!a.layer && (css(a.layer).position === "sticky" || ["top", "bottom", "left", "right"].some(k => Math.abs(a.layer!.getBoundingClientRect()[k as "top"] - (k === "bottom" ? H : k === "right" ? W : 0)) <= 1));
    if (!onBar && a.r.width < W - 2 && !scrollsSideways(a.el) && !meant(a.el) && (a.r.left < SCREEN - 2 || a.r.right > W - SCREEN + 2)) out.add(`cramped: the box ${name(a.el)} touches the side of the screen`);
    for (let j = i + 1; j < boxes.length; j++) {
      const b = boxes[j]!;
      if (a.layer !== b.layer || related(a.el, b.el) || meant(a.el) || meant(b.el)) continue;
      if (cut(a.r, b.r)) { out.add(`overlap: the box ${name(a.el)} is drawn over ${name(b.el)}`); continue; }
      const across = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top), along = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left);
      const gapX = Math.max(a.r.left, b.r.left) - Math.min(a.r.right, b.r.right), gapY = Math.max(a.r.top, b.r.top) - Math.min(a.r.bottom, b.r.bottom);
      if ((across > 4 && gapX > -1 && gapX < GAP - 1) || (along > 4 && gapY > -1 && gapY < GAP - 1)) out.add(`touching: the boxes ${name(a.el)} and ${name(b.el)} have no space between them`);
    }
  }
  // 3b. a grid with more columns than things to put in them: one side of the card is always empty
  for (const g of document.body.querySelectorAll("*")) {
    const s = css(g);
    if (s.display !== "grid" || !shown(g) || meant(g)) continue;
    // auto-fit drops its empty tracks to 0px: they are not columns
    const columns = s.gridTemplateColumns.split(" ").filter(t => t && t !== "0px").length, items = [...g.children].filter(c => shown(c) && css(c).position !== "absolute").length;
    if (columns >= 2 && items >= 1 && items < columns) out.add(`unbalanced: ${name(g)} has ${columns} columns for ${items} item(s), so one side stays empty`);
  }
  // 4. hidden under something else: at the top of the page (bars at the top) and at the end (bars at the bottom).
  //    A bar = sticky, or fixed against an edge of the screen. Anything else fixed floats (a card, a toast): it may lie
  //    over the text being read, but never over a bar, a real control (button, field, link) or the word that opened it.
  const bar = (l: Element) => { const o = l.getBoundingClientRect(); return css(l).position === "sticky" || o.top <= 1 || o.bottom >= H - 1 || o.left <= 1 || o.right >= W - 1; };
  const modal = (l: Element) => { const o = l.getBoundingClientRect(); return o.width >= W - 2 && o.height >= H - 2; };
  const control = (e: Element) => e.matches("button, a[href], input, textarea, select");
  const anchor = (e: Element) => !!e.closest("[aria-expanded=true], [aria-pressed=true][role=button], [data-anchor]");
  const targets = [...document.querySelectorAll("button, a[href], input, textarea, select, [role=button], [tabindex='0']")].filter(e => shown(e));
  const before = scroller.scrollTop;
  for (const at of ["now", "top", "end"]) {                           // a floating card is judged where it was opened
    const end = at === "end";
    if (at !== "now") { scroller.scrollTop = end ? scroller.scrollHeight : 0; await frame(); }
    const check = (el: Element, r: DOMRect, interactive: boolean) => {
      if (r.top < 0 || r.bottom > H || r.left < 0 || r.right > W || meant(el)) return;
      const points = interactive ? [[r.left + r.width / 2, r.top + r.height / 2], [r.left + 4, r.top + 4], [r.right - 4, r.bottom - 4]] : [[r.left + r.width / 2, r.top + r.height / 2]];
      for (const [x, y] of points) {
        const hit = document.elementFromPoint(x!, y!);
        if (!hit || related(hit, el) || meant(hit) || !shown(hit)) continue;   // an invisible field over its own label
        const over = layer(hit), mine = layer(el);
        if (over === mine) { out.add(`covered: ${name(el)} is under ${name(hit)}`); return; }
        if (!over || modal(over)) continue;                              // on a bar over the page; a sheet with its shade
        const atTop = over.getBoundingClientRect().top + over.getBoundingClientRect().height / 2 < H / 2;
        if (bar(over)) { if (at !== "now" && end !== atTop) { out.add(`covered: ${name(el)} stays under ${name(over)} even ${end ? "at the end of the page" : "at the top of the page"}`); return; } continue; }
        if (at === "now" && (control(el) || anchor(el))) { out.add(`covered: ${name(el)} is under the floating ${name(over)}`); return; }
      }
    };
    for (const e of targets) { const r = e.getClientRects()[0]; if (r) check(e, r, true); }    // a word that wraps: its first piece
    for (const u of runs) for (const r of [...u.el.getClientRects()].slice(0, 1)) check(u.el, r, false);
  }
  scroller.scrollTop = before;
  await frame();
  // 5. a floating card or toast drawn over a bar (the progress, the exit button, the tabs)
  const layers = [...new Set([...document.body.querySelectorAll("*")].map(e => /fixed|sticky/.test(css(e).position) ? e : null).filter((e): e is Element => !!e && shown(e) && !e.parentElement?.closest("[data-overlap]")))];
  const top = (e: Element) => layers.filter(l => l !== e && l.contains(e)).length === 0;
  const floating = layers.filter(l => top(l) && !bar(l) && !modal(l)), bars = layers.filter(l => top(l) && bar(l));
  for (const f of floating) for (const b of bars) {
    const fr = [...f.querySelectorAll("*")].filter(e => boxy(e) || e === f).map(e => e.getBoundingClientRect()).filter(r => r.width > 4), br = b.getBoundingClientRect();
    if (fr.some(r => cut(r, br))) out.add(`overlap: the floating ${name(f)} is drawn over the bar ${name(b)}`);
  }
    return [...out];
}
