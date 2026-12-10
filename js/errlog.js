// Error log, browser side. Loaded FIRST on every page so it sees every error after it.
// Catches: JavaScript errors, rejected promises, scripts/styles that failed to load, unknown pages, and every known
// failure the code reports itself with logErr(code, msg) (mic, AI correction, voice, lessons, sign-in, sync…).
// Events wait in localStorage (so offline errors are not lost) and go to POST /api/log in small batches, with the
// sign-in token when there is one. Same problem on the same page view is folded into one event (n = repeats).
// Never logs what the learner typed or said. Server side, storage and reading: functions/_lib/errlog.js.
(function(){
  const Q_KEY = "fv-errq", DEV_KEY = "fv-dev", MAX_VIEW = 25, MAX_Q = 60;
  const VER = ((document.currentScript && document.currentScript.src.match(/[?&]v=([^&]+)/)) || [])[1] || "";
  let dev = "";
  try { dev = localStorage.getItem(DEV_KEY) || ""; if (!dev){ dev = Math.random().toString(36).slice(2, 12); localStorage.setItem(DEV_KEY, dev); } } catch { dev = "nostore"; }
  const page = ()=>{ try { const u = new URL(location.href); u.searchParams.delete("key"); return u.pathname + u.search; } catch { return location.pathname; } };
  const load = ()=>{ try { const q = JSON.parse(localStorage.getItem(Q_KEY) || "[]"); return Array.isArray(q) ? q : []; } catch { return []; } };
  const save = q=>{ try { localStorage.setItem(Q_KEY, JSON.stringify(q.slice(-MAX_Q))); } catch {} };
  const view = Math.random().toString(36).slice(2, 8);            // this page view: folds repeats
  let count = 0, timer = 0, busy = false;

  // noise that is not ours: browser extensions, cross-origin "Script error." with nothing in it, a known harmless warning
  const NOISE = /ResizeObserver loop|^Script error\.?$|Non-Error promise rejection captured|chrome-extension:|moz-extension:|safari-extension:/i;

  function logErr(code, msg, extra){
    try {
      code = String(code || "error").replace(/[^a-z0-9_.:-]/gi, "_").slice(0, 60);
      msg = msg == null ? "" : String(msg).slice(0, 300);
      const stack = extra && extra.stack ? String(extra.stack).slice(0, 1500) : "";
      if (NOISE.test(msg) || NOISE.test(stack)) return;
      const q = load(), key = view + "|" + code + "|" + msg;
      const same = q.find(e=>e.k === key);
      if (same) same.n = Math.min((same.n || 1) + 1, 1000);
      else {
        if (++count > MAX_VIEW) return;                             // a loop of errors on one page: stop at 25
        q.push({k: key, code, msg, stack, page: page(), at: new Date().toISOString(), n: 1, dev, ver: VER});
      }
      save(q);
      clearTimeout(timer); timer = setTimeout(flush, 3000);
    } catch {}
  }

  async function flush(){
    if (busy || navigator.onLine === false) return;
    const q = load();
    if (!q.length) return;
    busy = true;
    try {
      // wait (a little) for the sign-in to settle, so the report knows which learner it was
      for (let i = 0; i < 16 && window.CLOUD && window.CLOUD.enabled && !window.CLOUD.ready; i++) await new Promise(r=>setTimeout(r, 500));
      const token = window.CLOUD && window.CLOUD.ready && window.CLOUD.token;
      const batch = q.slice(0, 25);
      const r = await fetch("/api/log", {method: "POST", keepalive: true,
        headers: Object.assign({"content-type": "application/json"}, token ? {authorization: "Bearer " + token} : {}),
        body: JSON.stringify({events: batch.map(({k, ...e})=>e)})});
      if (r.ok || r.status === 204 || r.status === 400 || r.status === 413){
        const sent = new Set(batch.map(e=>e.k));
        save(load().filter(e=>!sent.has(e.k)));
      }
    } catch {} finally { busy = false; }
    if (load().length) { clearTimeout(timer); timer = setTimeout(flush, 30000); }
  }

  addEventListener("error", e=>{
    const t = e.target;
    if (t && t !== window && t.tagName){                          // a resource that failed to load
      const src = t.src || t.href || "";
      if (/^(SCRIPT|LINK)$/.test(t.tagName) && src) logErr("load_failed", t.tagName.toLowerCase() + " " + src.replace(location.origin, ""));
      return;
    }
    logErr("js_error", e.message, {stack: (e.error && e.error.stack) || (e.filename ? e.filename.replace(location.origin, "") + ":" + e.lineno + ":" + e.colno : "")});
  }, true);
  addEventListener("unhandledrejection", e=>{
    const r = e.reason;
    if (r && r.name === "AbortError") return;                     // a cancelled request or sound: on purpose
    logErr("promise_rejected", r && r.message || String(r), {stack: r && r.stack});
  });
  addEventListener("online", ()=>setTimeout(flush, 1000));
  addEventListener("pagehide", flush);
  // pages that exist; anything else is a broken link (the host would otherwise show the home page silently)
  const PAGES = /^\/(index|lesson|grammar|review|profile|start|topics|practice)?(\.html)?$/;
  if (!PAGES.test(location.pathname)) logErr("page_not_found", location.pathname, {stack: document.referrer ? "from " + document.referrer.split("?")[0].replace(location.origin, "") : ""});
  // layout guard: anything wider than the screen (text that pushed its card out) is reported once per page, with the
  // element, so a missed case is found from the log and not from a learner's screenshot. Checked after load and after taps.
  let ovDone = false, ovT = 0;
  const desc = el => el.tagName.toLowerCase() + (typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0, 3).join(".") : "");
  function overflowCheck(){
    if (ovDone || document.hidden) return;
    const W = document.documentElement.clientWidth;
    for (const el of document.body.querySelectorAll("main *, .sheet *, .signin *")){
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const pastEdge = r.right > W + 2 || r.left < -2;
      const spills = el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2 && !/auto|scroll|hidden|clip/.test(getComputedStyle(el).overflowX);
      if (!pastEdge && !spills) continue;                            // text can spill out of a box that itself stays on screen
      let p = el.parentElement, clipped = false;                  // inside a box that scrolls or clips on purpose: fine
      while (p && p !== document.body){ if (/auto|scroll|hidden|clip/.test(getComputedStyle(p).overflowX)) { clipped = true; break; } p = p.parentElement; }
      if (clipped) continue;
      ovDone = true;
      const path = [desc(el), el.parentElement ? desc(el.parentElement) : ""].filter(Boolean).reverse().join(" > ");
      logErr("layout_overflow", path + (pastEdge ? " [" + Math.round(r.left) + "," + Math.round(r.right) + " of " + W + "]" : " [content " + el.scrollWidth + " in " + el.clientWidth + "]"), {stack: (el.textContent || "").trim().slice(0, 120)});
      return;
    }
  }
  const ovLater = ()=>{ clearTimeout(ovT); ovT = setTimeout(()=>(window.requestIdleCallback || setTimeout)(overflowCheck), 1500); };
  addEventListener("load", ovLater); addEventListener("click", ovLater, true);
  setTimeout(flush, 5000);                                         // leftovers from an earlier visit
  window.logErr = logErr;
})();
