// FluentVibes service worker: offline shell + daily reminder notifications (FCM data messages).
// RELEASE and FILES are filled in by the build (tools/release-plugin.ts): a new build = a new cache, old ones are removed.
const RELEASE = "91f0e7ec77", FILES = ["/grammar","/","/lesson","/practice","/profile","/review","/start","/topics","/content/catalog.json","/content/grammar/g-art.json","/content/grammar/g-comp.json","/content/grammar/g-deduce.json","/content/grammar/g-fut.json","/content/grammar/g-ger.json","/content/grammar/g-if1.json","/content/grammar/g-if2.json","/content/grammar/g-if3.json","/content/grammar/g-link.json","/content/grammar/g-pass.json","/content/grammar/g-past.json","/content/grammar/g-phr.json","/content/grammar/g-pp.json","/content/grammar/g-prep.json","/content/grammar/g-pres.json","/content/grammar/g-q.json","/content/grammar/g-quant.json","/content/grammar/g-rel.json","/content/grammar/g-rep.json","/content/grammar/g-should.json","/content/grammar/g-since.json","/content/grammar/g-too.json","/content/grammar/g-used.json","/content/grammar/g-wish.json","/content/lessons/ai-01.json","/content/lessons/ai-02.json","/content/lessons/ai-03.json","/content/lessons/ai-04.json","/content/lessons/ai-05.json","/content/lessons/ai-06.json","/content/lessons/br-01.json","/content/lessons/br-02.json","/content/lessons/br-03.json","/content/lessons/br-04.json","/content/lessons/br-05.json","/content/lessons/br-06.json","/content/lessons/cm-01.json","/content/lessons/cm-02.json","/content/lessons/cm-03.json","/content/lessons/cm-04.json","/content/lessons/cm-05.json","/content/lessons/cm-06.json","/content/lessons/hp-01.json","/content/lessons/hp-02.json","/content/lessons/hp-03.json","/content/lessons/hp-04.json","/content/lessons/hp-05.json","/content/lessons/hp-06.json","/content/lessons/ps-01.json","/content/lessons/ps-02.json","/content/lessons/ps-03.json","/content/lessons/ps-04.json","/content/lessons/ps-05.json","/content/lessons/ps-06.json","/content/lessons/st-01.json","/content/lessons/st-02.json","/content/lessons/st-03.json","/content/lessons/st-04.json","/content/lessons/st-05.json","/content/lessons/st-06.json","/assets/404-yfLWwGwm.js","/assets/AppShell-BKazgdYS.js","/assets/AppShell-DBivWQXu.css","/assets/Badge-BVaUNzGz.js","/assets/Badge-DO3ad1Xo.css","/assets/Card-B4OFUXgY.css","/assets/Card-CncIc65g.js","/assets/Choice-BXPyT8vU.css","/assets/Choice-_S7Om3WD.js","/assets/ChoiceGroup-BvfMEarF.js","/assets/ChoiceGroup-Cgo5Y_Uv.css","/assets/Drill-6w_FCldQ.css","/assets/Drill-BjyHjWn5.js","/assets/EndCard-DRpVRKuh.css","/assets/EndCard-z8zX2aiL.js","/assets/FocusPage-CJKo4mRn.css","/assets/FocusPage-DLRPGq7_.js","/assets/LinkButton-CrOw_xqr.js","/assets/MeaningCard-BpyEl2k9.css","/assets/MeaningCard-CJXfaDAk.js","/assets/Notice-DbbHDhzM.js","/assets/Notice-Dk0zLgZj.css","/assets/Nudges-LlSyYpOM.css","/assets/Nudges-P6tzvUn4.js","/assets/Page-BpDyd3Gh.css","/assets/Page-CcFZfaOC.js","/assets/ProgressBar-CuekX-dj.css","/assets/ProgressBar-DKoWLN6F.js","/assets/RankBar-BGf-Fbxo.js","/assets/RankBar-DX2O3SJU.css","/assets/RowLink-CPLt7Z2G.css","/assets/RowLink-dc5iwmdd.js","/assets/Skeleton-BT4c-mPK.css","/assets/Skeleton-BdWYaPux.js","/assets/SpeakButton-A-6SFiO7.css","/assets/SpeakButton-DU3y0M-N.js","/assets/StepPlayer-B8f6fjVv.js","/assets/StepPlayer-C68h36D0.css","/assets/TermRow-BA8B8FqZ.css","/assets/TermRow-Dri2XksR.js","/assets/TrackIcon-BLXg33bu.css","/assets/TrackIcon-DO-iEUua.js","/assets/View-BGauMsp9.js","/assets/View-BZ5koIPn.css","/assets/View-B_kIJK0G.css","/assets/View-BiV4wL9Y.js","/assets/View-BjtSxZh4.js","/assets/View-Bzo6eL_2.js","/assets/View-C-v_GDYZ.css","/assets/View-CAGCR1ql.js","/assets/View-CHbQ29xv.css","/assets/View-Cit3G7P9.js","/assets/View-CmW81BOC.js","/assets/View-CokxAhW6.css","/assets/View-Cqs24d5A.js","/assets/View-D7bMe36m.js","/assets/View-DENUk6H6.css","/assets/View-DOH-0TsE.css","/assets/View-DRQlRxe_.js","/assets/View-DUipEy8o.css","/assets/View-DX4rlyYh.js","/assets/View-DmkQFd8Q.js","/assets/View-Dmql5aiq.css","/assets/View-N0bWNDK3.css","/assets/View-R4RK3byj.css","/assets/View-VJk8qkJv.js","/assets/View-b6Nbqhms.css","/assets/View-txNS2gIb.css","/assets/compare-CoykmPez.css","/assets/compare-lOfFipSZ.js","/assets/count-BGMRd_tA.js","/assets/counts-DtoPYS5-.js","/assets/gram-CdEuF8gF.js","/assets/grammar-CXQGDQA0.js","/assets/grammar-t_Cp7yEh.css","/assets/home-BiVMmiDS.css","/assets/home-Ceqa5Q26.js","/assets/index.esm-6I1SydoZ.js","/assets/index.esm-DHK391sb.js","/assets/index.esm-DY1Frux4.js","/assets/index.esm-Dc-i0ZwO.js","/assets/kind-BrBuukfv.js","/assets/kind-DVqSHzzO.css","/assets/lesson-Z5mT0-DP.css","/assets/lesson-lTe6iuPR.js","/assets/loadLesson-DlGcbZnp.js","/assets/loadUnit-D0QvMwI8.js","/assets/path-15Jj8SVU.js","/assets/practice-CIuvfxKe.js","/assets/practice-DtW5pm5V.css","/assets/profile-BY21CdXF.css","/assets/profile-DoMZaVGe.js","/assets/review-BMo6BE31.js","/assets/review-DCN3RGL3.css","/assets/start-BxZ640ww.js","/assets/start-DSKuU2eN.css","/assets/topics-BFJumCcA.css","/assets/topics-Bs2mjD62.js","/assets/useListen-BAc8HlKr.js","/assets/useListen-gNVr7NDh.css","/assets/usePath-DGLbyPTL.js"];
const CACHE = "fv-" + RELEASE;
// Lesson audio kept on the device: a clip never changes for the same text (the server versions its own keys),
// so it is served from here, offline too, and only downloaded once per device. Capped at TTS_MAX clips.
const TTS = "fv-tts-v2", TTS_MAX = 1500;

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
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("fv-") && k !== CACHE && k !== TTS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

async function ttsFetch(req) {
  const c = await caches.open(TTS);
  const hit = await c.match(req);
  if (hit) return hit;
  const r = await fetch(req, { cache: "no-cache" });       // not the browser's own copy: a lesson may have its recorded voice by now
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
