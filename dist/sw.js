// FluentVibes service worker: offline shell + daily reminder notifications (FCM data messages).
// RELEASE and FILES are filled in by the build (tools/release-plugin.ts): a new build = a new cache, old ones are removed.
const RELEASE = "ad88fdf8d4", FILES = ["/grammar","/","/lab","/lesson","/practice","/profile","/read","/review","/start","/topics","/content/catalog.json","/content/grammar/g-art.json","/content/grammar/g-comp.json","/content/grammar/g-deduce.json","/content/grammar/g-fut.json","/content/grammar/g-ger.json","/content/grammar/g-if1.json","/content/grammar/g-if2.json","/content/grammar/g-if3.json","/content/grammar/g-link.json","/content/grammar/g-pass.json","/content/grammar/g-past.json","/content/grammar/g-phr.json","/content/grammar/g-pp.json","/content/grammar/g-prep.json","/content/grammar/g-pres.json","/content/grammar/g-q.json","/content/grammar/g-quant.json","/content/grammar/g-rel.json","/content/grammar/g-rep.json","/content/grammar/g-should.json","/content/grammar/g-since.json","/content/grammar/g-too.json","/content/grammar/g-used.json","/content/grammar/g-wish.json","/content/lessons/ai-01.json","/content/lessons/ai-02.json","/content/lessons/ai-03.json","/content/lessons/ai-04.json","/content/lessons/ai-05.json","/content/lessons/ai-06.json","/content/lessons/br-01.json","/content/lessons/br-02.json","/content/lessons/br-03.json","/content/lessons/br-04.json","/content/lessons/br-05.json","/content/lessons/br-06.json","/content/lessons/cm-01.json","/content/lessons/cm-02.json","/content/lessons/cm-03.json","/content/lessons/cm-04.json","/content/lessons/cm-05.json","/content/lessons/cm-06.json","/content/lessons/hp-01.json","/content/lessons/hp-02.json","/content/lessons/hp-03.json","/content/lessons/hp-04.json","/content/lessons/hp-05.json","/content/lessons/hp-06.json","/content/lessons/ps-01.json","/content/lessons/ps-02.json","/content/lessons/ps-03.json","/content/lessons/ps-04.json","/content/lessons/ps-05.json","/content/lessons/ps-06.json","/content/lessons/st-01.json","/content/lessons/st-02.json","/content/lessons/st-03.json","/content/lessons/st-04.json","/content/lessons/st-05.json","/content/lessons/st-06.json","/assets/404-CzC0qYLa.js","/assets/AdultGate-CO_JjyK9.js","/assets/AppShell-7qEGwL3A.js","/assets/AppShell-DBivWQXu.css","/assets/Badge-CYCD3Y_t.js","/assets/Badge-DO3ad1Xo.css","/assets/Card-B4OFUXgY.css","/assets/Card-CACPYo2D.js","/assets/Choice-DYWXsAQK.css","/assets/Choice-D_PbdRDl.js","/assets/ChoiceGroup-C8mf3ltA.js","/assets/ChoiceGroup-Cgo5Y_Uv.css","/assets/Drill-6w_FCldQ.css","/assets/Drill-Bt3b0jPR.js","/assets/EndCard-DRpVRKuh.css","/assets/EndCard-DSLVvyf-.js","/assets/FocusPage-2eWxambj.js","/assets/FocusPage-CJKo4mRn.css","/assets/LinkButton-BA-VJv_q.js","/assets/MeaningCard-BKVOahqb.js","/assets/MeaningCard-pzRD-Hlg.css","/assets/Notice-B3PR8N_A.js","/assets/Notice-Dk0zLgZj.css","/assets/Nudges-BxBu4DZG.js","/assets/Nudges-LlSyYpOM.css","/assets/OpenProblem-Cu2Cl173.js","/assets/Page-BpDyd3Gh.css","/assets/Page-C532Pq58.js","/assets/ProgressBar-BqWJ3PKj.js","/assets/ProgressBar-CuekX-dj.css","/assets/RankBar-B-nvo-e7.js","/assets/RankBar-DX2O3SJU.css","/assets/Reader-B8_RnrJ8.css","/assets/Reader-C_e5L4Q3.js","/assets/RowLink-CHqF2B2T.js","/assets/RowLink-CPLt7Z2G.css","/assets/Skeleton-BT4c-mPK.css","/assets/Skeleton-Qm6MwHU1.js","/assets/SpeakButton-16kqKJrv.js","/assets/SpeakButton-A-6SFiO7.css","/assets/StepPlayer-BxD8fs8u.js","/assets/StepPlayer-C68h36D0.css","/assets/TermRow-BA8B8FqZ.css","/assets/TermRow-CIg_odpC.js","/assets/TrackIcon-BLXg33bu.css","/assets/TrackIcon-kh3Mwf_M.js","/assets/View-3benigCK.js","/assets/View-BWFmIHE7.js","/assets/View-BZ5koIPn.css","/assets/View-B_kIJK0G.css","/assets/View-BhW5jq1N.js","/assets/View-BqECxrOX.js","/assets/View-C-v_GDYZ.css","/assets/View-CHbQ29xv.css","/assets/View-CNuM69Km.js","/assets/View-CauAFzOB.css","/assets/View-CfLHYAI3.js","/assets/View-Cl87kwmL.js","/assets/View-CokxAhW6.css","/assets/View-DENUk6H6.css","/assets/View-DOH-0TsE.css","/assets/View-DUvHPZcv.js","/assets/View-Dmql5aiq.css","/assets/View-DwF2JC_K.js","/assets/View-JTwHoed5.js","/assets/View-N0bWNDK3.css","/assets/View-R4RK3byj.css","/assets/View-YEDC5x7q.js","/assets/View-ZUhkKJSZ.js","/assets/View-jvCIKjI6.css","/assets/View-twwPzLPu.js","/assets/View-txNS2gIb.css","/assets/Why-CHknlfQX.js","/assets/Why-DVqSHzzO.css","/assets/compare-CoykmPez.css","/assets/compare-mTaudNxm.js","/assets/count-BGMRd_tA.js","/assets/counts-8tG2U_Ho.js","/assets/gram-T6ks-pZO.js","/assets/grammar-B_Y4fGXa.css","/assets/grammar-taUf8EZ-.js","/assets/home-B1Gm05Si.js","/assets/home-BiVMmiDS.css","/assets/index.esm-6I1SydoZ.js","/assets/index.esm-DHK391sb.js","/assets/index.esm-DY1Frux4.js","/assets/index.esm-Dc-i0ZwO.js","/assets/kind-DLGnMDni.js","/assets/kind-DOc6skV4.js","/assets/kind-DXVZEQT-.js","/assets/lab-BAeSMgDj.js","/assets/lab-Ba7Yn3ts.css","/assets/lesson-X-QrX-9K.js","/assets/lesson-Z5mT0-DP.css","/assets/loadLesson-DCMuVczd.js","/assets/loadUnit-DGJMmbQJ.js","/assets/path-Bkne35j0.js","/assets/practice-DTCMtvky.js","/assets/practice-DtW5pm5V.css","/assets/profile-BY21CdXF.css","/assets/profile-SCsTJDvU.js","/assets/read-BGRocNJ7.js","/assets/read-iNM0wqTD.css","/assets/review-CY5Y9zG9.js","/assets/review-DCN3RGL3.css","/assets/start-DJ9NUii9.js","/assets/start-DSKuU2eN.css","/assets/text-DRcx2kCf.js","/assets/topics-BIMLXnZk.js","/assets/topics-DQTye5v5.css","/assets/useListen-gNVr7NDh.css","/assets/useListen-yarrnChn.js","/assets/usePath-_VkQse6L.js"];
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
