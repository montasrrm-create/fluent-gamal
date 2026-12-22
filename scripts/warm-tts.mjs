// Warms the permanent TTS store (server/modules/speech + generated) with every clip the built-in lessons and
// grammar units can say, so the first learner to open a lesson never waits for the AI and the audio is fixed.
// Runs daily from .github/workflows/warm-tts.yml shortly before the Workers AI free allocation resets (00:00 UTC),
// so it only spends what learners left unused that day. It stops at the first sign the quota is gone
// (3 failures in a row), and clips that already exist cost nothing (x-tts: hit / db).
//   node scripts/warm-tts.mjs [https://fluent-gamal.pages.dev] [--dry]
import fs from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const host = (process.argv.find(a => a.startsWith("http")) || "https://fluent-gamal.pages.dev").replace(/\/$/, "");
const dry = process.argv.includes("--dry");

// the client's own split/clean (js/common.js), so every request hits the same cache key the app uses
const common = fs.readFileSync(root + "js/common.js", "utf8");
const grab = name => common.match(new RegExp(`function ${name}\\(.*?\\r?\\n}\\r?\\n`, "s"))[0];
const ctx = vm.createContext({});
vm.runInContext(`const TTS_MAX = 380;\n${grab("ttsClean")}\n${grab("ttsLively")}\n${grab("ttsSplit")}\nthis.ttsSplit = ttsSplit;`, ctx);

const box = vm.createContext({ console });
const files = fs.readdirSync(root + "data").filter(f => f.endsWith(".js") && f !== "placement.js").sort((a, b) => (b === "tracks.js") - (a === "tracks.js"));
for (const f of files) vm.runInContext(fs.readFileSync(root + "data/" + f, "utf8").replace(/^const (\w+)\s*=/gm, "var $1 ="), box);
const byId = Object.fromEntries(box.LESSONS.map(l => [l.id, l]));
const lessons = [...box.ORDER.map(id => byId[id]).filter(Boolean), ...box.LESSONS.filter(l => !box.ORDER.includes(l.id))];

// same list as the lesson page prefetch (js/lesson.js), lesson by lesson in the recommended order, then grammar
const texts = [];
for (const L of lessons) {
  texts.push(L.story && L.story.title, L.story && L.story.text, ...(L.note && L.note.ex || []), ...(L.words || []).flatMap(w => [w[0], w[2]]),
    ...(L.shadow || []), ...(L.gaps || []).map(g => g[0].replace("___", g[1])),
    ...(L.order || []).map(o => typeof o === "string" ? o : Array.isArray(o) ? o[0] : o && o.en));
}
for (const U of box.GRAMMAR || []) for (const it of U.items || []) { const m = it[0].match(/^(.*?)\{([^}]+)\}(.*)$/); if (m) texts.push(m[1] + m[2] + m[3]); }
const clips = [...new Set(texts.filter(Boolean).flatMap(t => [...ctx.ttsSplit(t)]))];
const total = clips.reduce((n, c) => n + c.length, 0);
console.log(`${clips.length} clips, ${total} chars → ${host}${dry ? " (dry run)" : ""}`);
if (dry) process.exit(0);

const tally = { hit: 0, edge: 0, db: 0, r2: 0, ai: 0, fail: 0 };
let aiChars = 0, failRow = 0;
for (const c of clips) {
  let src = "fail";
  try {
    const r = await fetch(host + "/api/tts?text=" + encodeURIComponent(c), { headers: { "user-agent": "fluentvibes-warm/1.0" } });
    await r.arrayBuffer();
    src = r.ok ? (r.headers.get("x-tts") || "hit") : "fail";
  } catch { src = "fail"; }
  tally[src] = (tally[src] || 0) + 1;
  if (src === "ai") aiChars += c.length;
  failRow = src === "fail" ? failRow + 1 : 0;
  if (failRow >= 3) { console.log("3 failures in a row: today's AI quota is used up, stopping."); break; }
}
const stored = tally.hit + tally.edge + tally.db + tally.r2 + tally.ai;
console.log(`made now: ${tally.ai} clips (${aiChars} chars) · already stored: ${stored - tally.ai} · failed: ${tally.fail}`);
console.log(`progress: ${stored}/${clips.length} clips stored (${Math.round(stored / clips.length * 100)}%)`);
