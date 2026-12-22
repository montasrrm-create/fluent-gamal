// FluentVibes service worker: offline shell + daily reminder notifications (FCM data messages).
// RELEASE and FILES are filled in by the build (tools/release-plugin.ts): a new build = a new cache, old ones are removed.
const RELEASE = "e7619e91bd", FILES = ["/grammar","/","/lesson","/practice","/profile","/review","/start","/topics","/content/catalog.json","/content/grammar/g-art.json","/content/grammar/g-comp.json","/content/grammar/g-deduce.json","/content/grammar/g-fut.json","/content/grammar/g-ger.json","/content/grammar/g-if1.json","/content/grammar/g-if2.json","/content/grammar/g-if3.json","/content/grammar/g-link.json","/content/grammar/g-pass.json","/content/grammar/g-past.json","/content/grammar/g-phr.json","/content/grammar/g-pp.json","/content/grammar/g-prep.json","/content/grammar/g-pres.json","/content/grammar/g-q.json","/content/grammar/g-quant.json","/content/grammar/g-rel.json","/content/grammar/g-rep.json","/content/grammar/g-should.json","/content/grammar/g-since.json","/content/grammar/g-too.json","/content/grammar/g-used.json","/content/grammar/g-wish.json","/content/lessons/ai-01.json","/content/lessons/ai-02.json","/content/lessons/ai-03.json","/content/lessons/ai-04.json","/content/lessons/ai-05.json","/content/lessons/ai-06.json","/content/lessons/br-01.json","/content/lessons/br-02.json","/content/lessons/br-03.json","/content/lessons/br-04.json","/content/lessons/br-05.json","/content/lessons/br-06.json","/content/lessons/cm-01.json","/content/lessons/cm-02.json","/content/lessons/cm-03.json","/content/lessons/cm-04.json","/content/lessons/cm-05.json","/content/lessons/cm-06.json","/content/lessons/hp-01.json","/content/lessons/hp-02.json","/content/lessons/hp-03.json","/content/lessons/hp-04.json","/content/lessons/hp-05.json","/content/lessons/hp-06.json","/content/lessons/ps-01.json","/content/lessons/ps-02.json","/content/lessons/ps-03.json","/content/lessons/ps-04.json","/content/lessons/ps-05.json","/content/lessons/ps-06.json","/content/lessons/st-01.json","/content/lessons/st-02.json","/content/lessons/st-03.json","/content/lessons/st-04.json","/content/lessons/st-05.json","/content/lessons/st-06.json","/content/placement.json","/assets/404-BctTGI2j.js","/assets/Badge-DL-P5aZY.js","/assets/Badge-DO3ad1Xo.css","/assets/Card-B4OFUXgY.css","/assets/Card-N5HbbOG_.js","/assets/Choice-BXPyT8vU.css","/assets/Choice-BXSSGT-9.js","/assets/ChoiceGroup-DUMcFQ45.css","/assets/ChoiceGroup-mWF7yvAa.js","/assets/Drill-6w_FCldQ.css","/assets/Drill-DLmpYAew.js","/assets/EndCard-B1no3QMu.js","/assets/EndCard-DRpVRKuh.css","/assets/FocusPage-Bnqn_dMC.js","/assets/FocusPage-CJKo4mRn.css","/assets/LinkButton-Bcwv0MdS.js","/assets/Notice-Dc67ByAO.js","/assets/Notice-Dk0zLgZj.css","/assets/Nudges-LlSyYpOM.css","/assets/Nudges-N0UXZm7a.js","/assets/Page-D3U5zIOj.js","/assets/Page-Dv72u6d3.css","/assets/ProgressBar-CuekX-dj.css","/assets/ProgressBar-w5OY2LJq.js","/assets/RowLink-BIDDON_v.js","/assets/RowLink-CPLt7Z2G.css","/assets/Shell-Bamyk8qU.js","/assets/Shell-DBOsKJV3.css","/assets/Skeleton-BT4c-mPK.css","/assets/Skeleton-BuVtW2PE.js","/assets/SpeakButton-A-6SFiO7.css","/assets/SpeakButton-B6LrYcKN.js","/assets/StepPlayer-BzeaJ8PI.js","/assets/StepPlayer-DdLE2A-F.css","/assets/TermRow-BA8B8FqZ.css","/assets/TermRow-Dhm2av_b.js","/assets/TrackIcon-BLXg33bu.css","/assets/TrackIcon-Sr5Dc961.js","/assets/Verdict-DOXwWFuk.css","/assets/Verdict-DwEvLAw4.js","/assets/View-BEAB9Nkh.css","/assets/View-BENv9prx.js","/assets/View-BLYB8PMN.js","/assets/View-BZ5koIPn.css","/assets/View-B_kIJK0G.css","/assets/View-Bscg-x9X.js","/assets/View-BzrxTwBj.js","/assets/View-C8K4GZTC.js","/assets/View-CHbQ29xv.css","/assets/View-CokxAhW6.css","/assets/View-DAmIPmyD.js","/assets/View-DENUk6H6.css","/assets/View-DF1IQafG.js","/assets/View-DHMjaqvM.css","/assets/View-DYFa_HLF.js","/assets/View-DcR7xHaJ.js","/assets/View-DjXvN-zR.js","/assets/View-DmIbMnIQ.css","/assets/View-Dmql5aiq.css","/assets/View-DpXvrbtU.js","/assets/View-N0bWNDK3.css","/assets/View-R4RK3byj.css","/assets/View-X6qT2DjO.js","/assets/View-b6Nbqhms.css","/assets/View-btpOfnXB.js","/assets/View-txNS2gIb.css","/assets/compare-BusUE2VR.js","/assets/compare-DbP4po8H.css","/assets/count-1Dzmbs24.js","/assets/counts-CHlSChDc.js","/assets/days-B5PHAb2u.js","/assets/days-DX2O3SJU.css","/assets/gram-Cqw5hXvb.js","/assets/grammar-ByzshmFc.js","/assets/grammar-t_Cp7yEh.css","/assets/home-BiVMmiDS.css","/assets/home-CJvlTxqc.js","/assets/index.esm-6I1SydoZ.js","/assets/index.esm-DHK391sb.js","/assets/index.esm-DY1Frux4.js","/assets/index.esm-Dc-i0ZwO.js","/assets/kind-CiOSinMb.js","/assets/lesson-B4mEGf5J.js","/assets/lesson-Z5mT0-DP.css","/assets/loadLesson-BIACCuzb.js","/assets/loadUnit-XW6w9NSz.js","/assets/path-hYFWIyMH.js","/assets/practice-BPjslQPX.js","/assets/profile-1S438ZCw.js","/assets/profile-BY21CdXF.css","/assets/random-BuVGBYUl.js","/assets/random-DVqSHzzO.css","/assets/review-DIccysvm.css","/assets/review-Mywc2Xeu.js","/assets/start-B-WOjnlp.css","/assets/start-t4gzPy8J.js","/assets/topics-BFJumCcA.css","/assets/topics-CZIbg8D2.js","/assets/useListen-B45dPnEL.css","/assets/useListen-CJpCmIjw.js","/assets/usePath-BOo06q9S.js","/assets/useReadAloud-DRc0Q_HU.js"];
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
