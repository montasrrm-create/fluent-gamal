// FluentVibes service worker: offline shell + daily reminder notifications (FCM data messages).
// RELEASE and FILES are filled in by the build (tools/release-plugin.ts): a new build = a new cache, old ones are removed.
const RELEASE = "f1131edd2a", FILES = ["/grammar","/","/lab","/lesson","/practice","/profile","/read","/review","/start","/topics","/content/catalog.json","/content/grammar/g-art.json","/content/grammar/g-comp.json","/content/grammar/g-deduce.json","/content/grammar/g-fut.json","/content/grammar/g-ger.json","/content/grammar/g-if1.json","/content/grammar/g-if2.json","/content/grammar/g-if3.json","/content/grammar/g-link.json","/content/grammar/g-pass.json","/content/grammar/g-past.json","/content/grammar/g-phr.json","/content/grammar/g-pp.json","/content/grammar/g-prep.json","/content/grammar/g-pres.json","/content/grammar/g-q.json","/content/grammar/g-quant.json","/content/grammar/g-rel.json","/content/grammar/g-rep.json","/content/grammar/g-should.json","/content/grammar/g-since.json","/content/grammar/g-too.json","/content/grammar/g-used.json","/content/grammar/g-wish.json","/content/lessons/ai-01.json","/content/lessons/ai-02.json","/content/lessons/ai-03.json","/content/lessons/ai-04.json","/content/lessons/ai-05.json","/content/lessons/ai-06.json","/content/lessons/br-01.json","/content/lessons/br-02.json","/content/lessons/br-03.json","/content/lessons/br-04.json","/content/lessons/br-05.json","/content/lessons/br-06.json","/content/lessons/cm-01.json","/content/lessons/cm-02.json","/content/lessons/cm-03.json","/content/lessons/cm-04.json","/content/lessons/cm-05.json","/content/lessons/cm-06.json","/content/lessons/hp-01.json","/content/lessons/hp-02.json","/content/lessons/hp-03.json","/content/lessons/hp-04.json","/content/lessons/hp-05.json","/content/lessons/hp-06.json","/content/lessons/ps-01.json","/content/lessons/ps-02.json","/content/lessons/ps-03.json","/content/lessons/ps-04.json","/content/lessons/ps-05.json","/content/lessons/ps-06.json","/content/lessons/st-01.json","/content/lessons/st-02.json","/content/lessons/st-03.json","/content/lessons/st-04.json","/content/lessons/st-05.json","/content/lessons/st-06.json","/assets/404-D6v-8I2U.js","/assets/AdultGate-DPemNaWC.js","/assets/AppShell-B21aulkj.css","/assets/AppShell-DOhiKZ7Y.js","/assets/Badge-DO3ad1Xo.css","/assets/Badge-DiFc0TAA.js","/assets/Card-B4OFUXgY.css","/assets/Card-BZb1034e.js","/assets/Choice-BE1ZwOZe.js","/assets/Choice-DYWXsAQK.css","/assets/ChoiceGroup-Cgo5Y_Uv.css","/assets/ChoiceGroup-DBSxb9Hd.js","/assets/Drill-6w_FCldQ.css","/assets/Drill-D1QoKJYf.js","/assets/EndCard-CPws16Nu.js","/assets/EndCard-DRpVRKuh.css","/assets/FocusPage-B-9TT8YJ.css","/assets/FocusPage-sAC-8OGJ.js","/assets/LinkButton-COhwIPTb.js","/assets/MeaningCard-A_uItHZA.js","/assets/MeaningCard-BXzSv67W.css","/assets/Notice-D8oiFCXK.js","/assets/Notice-Dk0zLgZj.css","/assets/Nudges-2NeSVR6f.css","/assets/Nudges-CjDSwdZO.js","/assets/OpenProblem-BOFYDnW_.js","/assets/Page-BH1OGRMK.css","/assets/Page-mqKfGPel.js","/assets/ProgressBar-CuekX-dj.css","/assets/ProgressBar-Dtlu5e64.js","/assets/RankBar-CXatFwfV.js","/assets/RankBar-DX2O3SJU.css","/assets/Reader-B8_RnrJ8.css","/assets/Reader-BLWzb0k-.js","/assets/RowLink-CPLt7Z2G.css","/assets/RowLink-fQZyQypc.js","/assets/Skeleton-BT4c-mPK.css","/assets/Skeleton-C3jRpccC.js","/assets/SpeakButton-A-6SFiO7.css","/assets/SpeakButton-Kc100Gqz.js","/assets/StepPlayer-BCW79L9t.js","/assets/StepPlayer-CCEJksWt.css","/assets/TermRow-BA8B8FqZ.css","/assets/TermRow-L56HRBn0.js","/assets/TrackIcon-BLXg33bu.css","/assets/TrackIcon-DLcODUUx.js","/assets/View-0U60hNrt.js","/assets/View-B1NIKEFh.js","/assets/View-BW8nkNTY.js","/assets/View-BZ5koIPn.css","/assets/View-B_kIJK0G.css","/assets/View-C-v_GDYZ.css","/assets/View-CHbQ29xv.css","/assets/View-CauAFzOB.css","/assets/View-CoU8X6uS.js","/assets/View-CokxAhW6.css","/assets/View-CqTEco43.js","/assets/View-CqTK3QlL.js","/assets/View-Cyi2_qzY.js","/assets/View-DENUk6H6.css","/assets/View-DISzwyUc.js","/assets/View-DOH-0TsE.css","/assets/View-DSPxVZAl.js","/assets/View-Dmql5aiq.css","/assets/View-N0bWNDK3.css","/assets/View-R4RK3byj.css","/assets/View-YALjkXDu.js","/assets/View-cUunw-4l.js","/assets/View-cwo-AiAt.js","/assets/View-jvCIKjI6.css","/assets/View-qpzBGyIF.js","/assets/View-txNS2gIb.css","/assets/Why-DVqSHzzO.css","/assets/Why-d3e4dVfr.js","/assets/compare-BMsbYM6H.js","/assets/compare-CoykmPez.css","/assets/count-BGMRd_tA.js","/assets/counts-BVbo9D5g.js","/assets/gram-Bm2s6v50.js","/assets/grammar-B_Y4fGXa.css","/assets/grammar-WAQ4rXY1.js","/assets/home-BiVMmiDS.css","/assets/home-DErYViSv.js","/assets/ids-CIo8wVDs.js","/assets/index.esm-6I1SydoZ.js","/assets/index.esm-DHK391sb.js","/assets/index.esm-DY1Frux4.js","/assets/index.esm-Dc-i0ZwO.js","/assets/kind-BI_YsvYN.js","/assets/kind-ByS8pOMA.js","/assets/kind-DOc6skV4.js","/assets/lab-68kTB7Cv.js","/assets/lab-jvdIzeXv.css","/assets/lesson-BeQWFL8C.js","/assets/lesson-ZqE9UcSP.css","/assets/loadLesson-B8QMfPjE.js","/assets/loadUnit-CSwPVEzo.js","/assets/path-DdzA4F5s.js","/assets/practice-DtW5pm5V.css","/assets/practice-z8h8jWlD.js","/assets/profile-CqydAym4.css","/assets/profile-glxvHQlE.js","/assets/read-8BgENcve.js","/assets/read-CkwmYmUQ.css","/assets/review-B7pW6-Qs.js","/assets/review-DCN3RGL3.css","/assets/start-B1gJRgc2.js","/assets/start-DSKuU2eN.css","/assets/text-CR6ZwPGA.js","/assets/topics-CRSvupiI.js","/assets/topics-DQTye5v5.css","/assets/useListen-BgZvWSGE.js","/assets/useListen-Drpn-4Z6.css","/assets/usePath-mpLt2hBA.js"];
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
