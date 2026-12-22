// A phone that opened the app once must open every page and every built-in lesson without a connection.
// Real browser (the installed Chrome) on the built site.   npm run build && npm run test:offline
import { launch } from "../tools/bidi-kit/bin/bidi-audit.mjs";
import { serveDist } from "./lib/dist-server.mjs";

const site = await serveDist(), browser = await launch(), context = await browser.newContext({ viewport: { width: 390, height: 800 } }), page = await context.newPage();
const root = file => `[data-src='${file}']`;
const PAGES = {
  "": "features/home/NextCard.tsx", "start?step=interests": "features/start/Interests.tsx", topics: "features/topics/TrackList.tsx", grammar: "ui/Page/Page.tsx", "grammar?u=g-pp": "ui/Rich/Rich.tsx",
  review: "ui/Page/Page.tsx", profile: "features/profile/PlanCard.tsx", "practice?type=order": "exercises/_player/ItemPlayer.tsx",
  "lesson?id=hp-01": "features/lesson/Segments.tsx", "lesson.html?id=st-05": "features/lesson/Segments.tsx",
};
let failed = 0;
const ok = (good, what) => { if (!good) failed++; console.log(good ? "ok  " : "FAIL", what); };
// someone who has chosen their topics: a first visit is sent from page to page, which is not what is tested here
await context.addInitScript(() => { localStorage.fluent_v1 ||= JSON.stringify({ xp: 0, done: {}, profile: { interests: ["hp", "st"], onb: 1, at: 1 } }); });
const errors = [];
page.on("pageerror", e => errors.push(e.message));
try {
  await page.goto(site.base);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(async () => { const keys = await caches.keys(); return keys.length && (await (await caches.open(keys[0])).keys()).length > 100; });
  site.close();
  await context.setOffline(true);
  for (const [path, file] of Object.entries(PAGES)) {
    const shown = await page.goto(site.base + path).then(() => page.locator(root(file)).first().waitFor({ timeout: 6000 })).then(() => true, () => false);
    ok(shown, `/${path}`);
  }
  ok(!errors.length, `no script errors ${errors.join(" | ")}`);
} finally { await browser.close(); site.close(); }
process.exit(failed ? 1 : 0);
