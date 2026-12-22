// FluentVibes service worker: offline shell + daily reminder notifications (FCM data messages).
// RELEASE and FILES are filled in by the build (tools/release-plugin.ts): a new build = a new cache, old ones are removed.
const RELEASE = "2a96cc7aab", FILES = ["/grammar","/","/lesson","/practice","/profile","/review","/start","/topics","/content/catalog.json","/content/grammar/g-art.json","/content/grammar/g-comp.json","/content/grammar/g-deduce.json","/content/grammar/g-fut.json","/content/grammar/g-ger.json","/content/grammar/g-if1.json","/content/grammar/g-if2.json","/content/grammar/g-if3.json","/content/grammar/g-link.json","/content/grammar/g-pass.json","/content/grammar/g-past.json","/content/grammar/g-phr.json","/content/grammar/g-pp.json","/content/grammar/g-prep.json","/content/grammar/g-pres.json","/content/grammar/g-q.json","/content/grammar/g-quant.json","/content/grammar/g-rel.json","/content/grammar/g-rep.json","/content/grammar/g-should.json","/content/grammar/g-since.json","/content/grammar/g-too.json","/content/grammar/g-used.json","/content/grammar/g-wish.json","/content/lessons/ai-01.json","/content/lessons/ai-02.json","/content/lessons/ai-03.json","/content/lessons/ai-04.json","/content/lessons/ai-05.json","/content/lessons/ai-06.json","/content/lessons/br-01.json","/content/lessons/br-02.json","/content/lessons/br-03.json","/content/lessons/br-04.json","/content/lessons/br-05.json","/content/lessons/br-06.json","/content/lessons/cm-01.json","/content/lessons/cm-02.json","/content/lessons/cm-03.json","/content/lessons/cm-04.json","/content/lessons/cm-05.json","/content/lessons/cm-06.json","/content/lessons/hp-01.json","/content/lessons/hp-02.json","/content/lessons/hp-03.json","/content/lessons/hp-04.json","/content/lessons/hp-05.json","/content/lessons/hp-06.json","/content/lessons/ps-01.json","/content/lessons/ps-02.json","/content/lessons/ps-03.json","/content/lessons/ps-04.json","/content/lessons/ps-05.json","/content/lessons/ps-06.json","/content/lessons/st-01.json","/content/lessons/st-02.json","/content/lessons/st-03.json","/content/lessons/st-04.json","/content/lessons/st-05.json","/content/lessons/st-06.json","/content/placement.json","/assets/404-DyJI6g6P.js","/assets/Badge-DCzcGPJc.js","/assets/Badge-DO3ad1Xo.css","/assets/Card-B4OFUXgY.css","/assets/Card-BL3NqLHJ.js","/assets/Choice-BXPyT8vU.css","/assets/Choice-ctx7CctS.js","/assets/ChoiceGroup-ClP9RhFI.js","/assets/ChoiceGroup-DUMcFQ45.css","/assets/Drill-6w_FCldQ.css","/assets/Drill-wDog1Mp2.js","/assets/EndCard-DRpVRKuh.css","/assets/EndCard-DvoyXoG3.js","/assets/FocusPage-CJKo4mRn.css","/assets/FocusPage-Cmh5alJl.js","/assets/LinkButton-Cv2ldVdI.js","/assets/MeaningCard-BpyEl2k9.css","/assets/MeaningCard-CmC-K_d-.js","/assets/Notice-BFXa6ur_.js","/assets/Notice-Dk0zLgZj.css","/assets/Nudges-CCDP__v7.js","/assets/Nudges-LlSyYpOM.css","/assets/Page-4or08T5b.js","/assets/Page-Dv72u6d3.css","/assets/ProgressBar-B1A_5XdJ.js","/assets/ProgressBar-CuekX-dj.css","/assets/RowLink-BZTxixy2.js","/assets/RowLink-CPLt7Z2G.css","/assets/Shell-CQqY7o5s.js","/assets/Shell-DBivWQXu.css","/assets/Skeleton-4leKEy2m.js","/assets/Skeleton-BT4c-mPK.css","/assets/SpeakButton-A-6SFiO7.css","/assets/SpeakButton-D5kMSwXf.js","/assets/StepPlayer-DdLE2A-F.css","/assets/StepPlayer-gvkMI4C7.js","/assets/TermRow-BA8B8FqZ.css","/assets/TermRow-D4jmiKse.js","/assets/TrackIcon-BLXg33bu.css","/assets/TrackIcon-D5VELx8c.js","/assets/Verdict-Ba7oHHjw.js","/assets/Verdict-DOXwWFuk.css","/assets/View--OlZg0Om.js","/assets/View-4royJROY.js","/assets/View-B0ITq8GT.js","/assets/View-BEylGDrF.js","/assets/View-BQnWtd1J.css","/assets/View-BRHveqzF.css","/assets/View-BUzKwAb_.js","/assets/View-BZ5koIPn.css","/assets/View-B_kIJK0G.css","/assets/View-BiWqnCzF.js","/assets/View-Bq5mb3d_.js","/assets/View-CFZwklCK.js","/assets/View-CGakx_9m.js","/assets/View-CHbQ29xv.css","/assets/View-CokxAhW6.css","/assets/View-DENUk6H6.css","/assets/View-DHMjaqvM.css","/assets/View-De27sQlx.js","/assets/View-Dmql5aiq.css","/assets/View-GNp2qpsK.js","/assets/View-JGRWiA3y.js","/assets/View-MzQPO15h.js","/assets/View-N0bWNDK3.css","/assets/View-R4RK3byj.css","/assets/View-b6Nbqhms.css","/assets/View-txNS2gIb.css","/assets/compare-CR81Xmwt.js","/assets/compare-CoykmPez.css","/assets/count-1Dzmbs24.js","/assets/counts-D56SOfoX.js","/assets/days-BxJHZpWl.js","/assets/days-DX2O3SJU.css","/assets/gram-aYvuHPvj.js","/assets/grammar-D2V4NEda.js","/assets/grammar-t_Cp7yEh.css","/assets/home-BiVMmiDS.css","/assets/home-CcBwbfg6.js","/assets/index.esm-6I1SydoZ.js","/assets/index.esm-DHK391sb.js","/assets/index.esm-DY1Frux4.js","/assets/index.esm-Dc-i0ZwO.js","/assets/kind-BAXN3UIi.js","/assets/lesson-Z5mT0-DP.css","/assets/lesson-ekacFI7w.js","/assets/loadLesson-CzP0fWK5.js","/assets/loadUnit-8cNa9k1w.js","/assets/path-GUwoO-Tq.js","/assets/practice-WJnXnOLq.js","/assets/profile-BY21CdXF.css","/assets/profile-C3opJPRG.js","/assets/random-C31ii2g-.js","/assets/random-DVqSHzzO.css","/assets/review-DIccysvm.css","/assets/review-cT5Cz06G.js","/assets/start-B-WOjnlp.css","/assets/start-Bg-Cdfue.js","/assets/topics-BFJumCcA.css","/assets/topics-D3roCFHX.js","/assets/useListen-Bt1osjEA.css","/assets/useListen-nSAJeB8c.js","/assets/usePath-CgvkTxnb.js"];
const CACHE = "fv-" + RELEASE;
// Lesson audio kept on the device: a clip never changes for the same text (the server versions its own keys),
// so it is served from here, offline too, and only downloaded once per device. Capped at TTS_MAX clips.
const TTS = "fv-tts-v1", TTS_MAX = 1500;

/** one page has one key: "/lesson.html?id=1", "/lesson" → "/lesson" (the host redirects .html to the short address) */
const pageKey = path => path.replace(/\.html$/, "").replace(/^\/index$/, "/");

/** keep a file, taken from an older release's cache when it is there (hashed names never change) */
async function keep(cache, path) {
  const old = path.startsWith("/assets/") && await caches.match(path);
  if (old) return cache.put(path, old);
  const r = await fetch(path, { cache: "no-cache" });
  if (r.ok && !r.redirected) await cache.put(path, r);
}
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => keep(c, f).catch(() => {})))));
  self.skipWaiting();
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== TTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function ttsFetch(req) {
  const c = await caches.open(TTS);
  const hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok && /audio/.test(r.headers.get("content-type") || "")) {
    await c.put(req, r.clone());
    c.keys().then(ks => { if (ks.length > TTS_MAX) return Promise.all(ks.slice(0, ks.length - TTS_MAX).map(k => c.delete(k))); }).catch(() => {});
  }
  return r;
}

async function assetFetch(req) {
  const hit = await caches.match(req);
  if (hit) return hit;
  const r = await fetch(req);
  if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
  return r;
}
/** network first (always fresh after a deploy), the kept copy when offline */
async function freshFetch(req, path) {
  const page = req.mode === "navigate", key = page ? pageKey(path) : req;
  try {
    const r = await fetch(req);
    if (r.ok && !r.redirected) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); }
    return r;
  } catch (e) {
    const kept = await caches.match(key) || (page && await caches.match("/"));
    if (kept) return kept;
    throw e;
  }
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname === "/api/tts") { e.respondWith(ttsFetch(e.request)); return; }
  if (/^\/(api|mcp|__)(\/|$)/.test(u.pathname)) return;                 // answers and sign-in pages are never kept
  e.respondWith(u.pathname.startsWith("/assets/") ? assetFetch(e.request) : freshFetch(e.request, u.pathname));
});

// FCM delivers {data:{title, body, link, tag}}; we draw the notification ourselves (RTL, our icon).
self.addEventListener("push", e => {
  let j = {}; try { j = e.data ? e.data.json() : {}; } catch {}
  const d = j.data || j.notification || j;
  if (!d.title) return;
  e.waitUntil(self.registration.showNotification(d.title, {
    body: d.body || "", dir: "rtl", lang: "ar", tag: d.tag || "daily", renotify: true,
    icon: "/icons/fv-192.png", badge: "/icons/badge-96.png", data: { link: d.link || "/" },
  }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || "/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(cs => {
    const c = cs.find(x => new URL(x.url).origin === location.origin);
    return c ? c.focus().then(w => w.navigate ? w.navigate(link) : w) : self.clients.openWindow(link);
  }));
});
