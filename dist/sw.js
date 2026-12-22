// FluentVibes service worker: offline shell + daily reminder notifications (FCM data messages).
// RELEASE and FILES are filled in by the build (tools/release-plugin.ts): a new build = a new cache, old ones are removed.
const RELEASE = "ef3036a033", FILES = ["/grammar","/","/lesson","/practice","/profile","/review","/start","/topics","/content/catalog.json","/content/grammar/g-art.json","/content/grammar/g-comp.json","/content/grammar/g-deduce.json","/content/grammar/g-fut.json","/content/grammar/g-ger.json","/content/grammar/g-if1.json","/content/grammar/g-if2.json","/content/grammar/g-if3.json","/content/grammar/g-link.json","/content/grammar/g-pass.json","/content/grammar/g-past.json","/content/grammar/g-phr.json","/content/grammar/g-pp.json","/content/grammar/g-prep.json","/content/grammar/g-pres.json","/content/grammar/g-q.json","/content/grammar/g-quant.json","/content/grammar/g-rel.json","/content/grammar/g-rep.json","/content/grammar/g-should.json","/content/grammar/g-since.json","/content/grammar/g-too.json","/content/grammar/g-used.json","/content/grammar/g-wish.json","/content/lessons/ai-01.json","/content/lessons/ai-02.json","/content/lessons/ai-03.json","/content/lessons/ai-04.json","/content/lessons/ai-05.json","/content/lessons/ai-06.json","/content/lessons/br-01.json","/content/lessons/br-02.json","/content/lessons/br-03.json","/content/lessons/br-04.json","/content/lessons/br-05.json","/content/lessons/br-06.json","/content/lessons/cm-01.json","/content/lessons/cm-02.json","/content/lessons/cm-03.json","/content/lessons/cm-04.json","/content/lessons/cm-05.json","/content/lessons/cm-06.json","/content/lessons/hp-01.json","/content/lessons/hp-02.json","/content/lessons/hp-03.json","/content/lessons/hp-04.json","/content/lessons/hp-05.json","/content/lessons/hp-06.json","/content/lessons/ps-01.json","/content/lessons/ps-02.json","/content/lessons/ps-03.json","/content/lessons/ps-04.json","/content/lessons/ps-05.json","/content/lessons/ps-06.json","/content/lessons/st-01.json","/content/lessons/st-02.json","/content/lessons/st-03.json","/content/lessons/st-04.json","/content/lessons/st-05.json","/content/lessons/st-06.json","/content/placement.json","/assets/404-C5yrSblZ.js","/assets/Badge-DO3ad1Xo.css","/assets/Badge-bshhVRbY.js","/assets/Card-B4OFUXgY.css","/assets/Card-Cv_gd8Rj.js","/assets/Choice-BXPyT8vU.css","/assets/Choice-c9e_HRol.js","/assets/Drill-CEAEvDJK.css","/assets/Drill-Dt5kX07z.js","/assets/EndCard-DRpVRKuh.css","/assets/EndCard-DkcWoU0W.js","/assets/FocusPage-BKSYNNLT.js","/assets/FocusPage-CJKo4mRn.css","/assets/LinkButton-Bh4E4Fy5.js","/assets/Notice-BvIG471i.js","/assets/Notice-Dk0zLgZj.css","/assets/Nudges-BlXhji1e.js","/assets/Nudges-LlSyYpOM.css","/assets/Page-B6ZId5av.css","/assets/Page-DIHdG5Au.js","/assets/ProgressBar-CAeMD-n6.js","/assets/ProgressBar-CuekX-dj.css","/assets/RowLink-CPLt7Z2G.css","/assets/RowLink-MALcDF0v.js","/assets/Shell-DBOsKJV3.css","/assets/Shell-DpcyP-6y.js","/assets/Skeleton-BT4c-mPK.css","/assets/Skeleton-CIe50XOq.js","/assets/SpeakButton-B7SFAgzv.js","/assets/SpeakButton-CLmeoB3n.css","/assets/StepPlayer-Bt3f59wl.css","/assets/StepPlayer-C5lyz3Df.js","/assets/TrackIcon-B3z4WJzE.js","/assets/TrackIcon-BLXg33bu.css","/assets/Verdict-DOXwWFuk.css","/assets/Verdict-DsRp67H1.js","/assets/View--6EEtZF6.js","/assets/View-6H9UEMV4.js","/assets/View-A36qWkp1.css","/assets/View-B8Co6GHR.css","/assets/View-B8ERpjE9.js","/assets/View-BEAB9Nkh.css","/assets/View-BEz8PXTF.js","/assets/View-C1Jj8vF-.css","/assets/View-CFwwK0aQ.js","/assets/View-ClQQSEjr.css","/assets/View-DENUk6H6.css","/assets/View-DHFR67lV.js","/assets/View-DHMjaqvM.css","/assets/View-DU0WcyJB.js","/assets/View-DmfKFo3Y.css","/assets/View-Dv2-LVXx.js","/assets/View-IMP9rnTr.js","/assets/View-N0bWNDK3.css","/assets/View-OAnJi6Qy.css","/assets/View-_RA0fGe8.js","/assets/View-b6Nbqhms.css","/assets/View-owLX5yj8.js","/assets/View-txNS2gIb.css","/assets/View-yfrVYm-m.js","/assets/compare-BKsBnxfa.js","/assets/compare-DbP4po8H.css","/assets/counts-BZpNO4Tl.js","/assets/days-DVbmEYSG.js","/assets/days-DX2O3SJU.css","/assets/grammar-Q4pPPLCL.js","/assets/grammar-t_Cp7yEh.css","/assets/home-BiVMmiDS.css","/assets/home-pdimri46.js","/assets/index.esm-6I1SydoZ.js","/assets/index.esm-DHK391sb.js","/assets/index.esm-DY1Frux4.js","/assets/index.esm-Dc-i0ZwO.js","/assets/kind-CkdPE7Z7.js","/assets/lesson-5sWuSkKc.js","/assets/lesson-DbHSDHvW.css","/assets/loadLesson-AH7g_XVU.js","/assets/loadUnit-wTwaujDg.js","/assets/path-DCPKylZY.js","/assets/practice-BYzoPWmM.js","/assets/profile-BY21CdXF.css","/assets/profile-c67Fcpmg.js","/assets/random-B-kuB7uX.js","/assets/random-DVqSHzzO.css","/assets/review-CyiJh99G.js","/assets/review-DIccysvm.css","/assets/rolldown-runtime-P3Pd_6ND.js","/assets/start-B-WOjnlp.css","/assets/start-CRRNKtqv.js","/assets/topics-DEbIsM2O.css","/assets/topics-aEEZ5als.js","/assets/useListen-DLfkzjX5.js","/assets/usePath-c7ak1mBN.js"];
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
