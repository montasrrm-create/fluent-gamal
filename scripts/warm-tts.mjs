// Warms the permanent TTS store (server/modules/speech + generated) with every clip the built-in lessons and
// grammar units can say, so the first learner to open a lesson never waits for the AI and the audio is fixed.
// Runs daily from .github/workflows/warm-tts.yml shortly before the Workers AI free allocation resets (00:00 UTC),
// so it only spends what learners left unused that day. It stops at the first sign the quota is gone
// (3 failures in a row) or after --max-chars new characters (GitHub often starts it hours late, on the next day's
// allowance, which belongs to the learners), and clips that already exist cost nothing (x-tts: hit / db).
//   node scripts/warm-tts.mjs [https://fluent-gamal.pages.dev] [--max-chars 1200] [--dry]
// The app's own splitter, so every request hits the same cache key the app uses (Node 24: runs TypeScript as it is).
import { ttsSplit } from "../src/services/audio/text.ts";
import { loadBuiltins } from "./lib/builtins.mjs";

const host = (process.argv.find(a => a.startsWith("http")) || "https://fluent-gamal.pages.dev").replace(/\/$/, "");
const limit = Number(process.argv[process.argv.indexOf("--max-chars") + 1]) || Infinity;
const dry = process.argv.includes("--dry");
const { LESSONS: lessons, GRAMMAR } = loadBuiltins();

// everything a lesson can say, lesson by lesson in the recommended order, then grammar
const texts = [];
for (const L of lessons) {
  texts.push(L.story && L.story.title, L.story && L.story.text, ...(L.note && L.note.ex || []), ...(L.words || []).flatMap(w => [w[0], w[2]]),
    ...(L.shadow || []), ...(L.gaps || []).map(g => g[0].replace("___", g[1])),
    ...(L.order || []).map(o => typeof o === "string" ? o : Array.isArray(o) ? o[0] : o && o.en));
}
for (const U of GRAMMAR) for (const it of U.items || []) { const m = it[0].match(/^(.*?)\{([^}]+)\}(.*)$/); if (m) texts.push(m[1] + m[2] + m[3]); }
const clips = [...new Set(texts.filter(Boolean).flatMap(t => [...ttsSplit(t)]))];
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
  if (aiChars >= limit) { console.log(`${limit} new characters today: the rest of the allowance is for the learners.`); break; }
  failRow = src === "fail" ? failRow + 1 : 0;
  if (failRow >= 3) { console.log("3 failures in a row: today's AI quota is used up, stopping."); break; }
}
const stored = tally.hit + tally.edge + tally.db + tally.r2 + tally.ai;
console.log(`made now: ${tally.ai} clips (${aiChars} chars) · already stored: ${stored - tally.ai} · failed: ${tally.fail}`);
console.log(`progress: ${stored}/${clips.length} clips stored (${Math.round(stored / clips.length * 100)}%)`);
