// Records every sentence of the lessons that has no stored voice yet. Run every night by .github/workflows/voice.yml.
//   node tools/voice/record.mjs https://fluent-gamal.pages.dev [--part 1/4] [--minutes 300] [--dry]
// Only counts are printed: the log of a public repository must not show the text of Pro lessons.
import { createHash } from "node:crypto";
import { ttsSplit } from "../../src/services/audio/text.ts";
import { spokenTexts } from "../../server/modules/speech/spoken.ts";
import { loadBuiltins } from "../../scripts/lib/builtins.mjs";
import { site } from "./server.mjs";

const arg = (name, fallback) => (process.argv.includes(name) ? process.argv[process.argv.indexOf(name) + 1] : fallback);
const host = (process.argv.find(a => a.startsWith("http")) ?? "").replace(/\/$/, ""), dry = process.argv.includes("--dry");
const [part, parts] = arg("--part", "1/1").split("/").map(Number), stopAt = Date.now() + Number(arg("--minutes", "300")) * 60_000;
if (!host) throw new Error("Which site? https://…");
const api = site(host), BATCH = 250;
const mine = clip => createHash("sha256").update(clip).digest().readUInt32BE(0) % parts === part - 1;

async function missing(texts, own) {
  const clips = [...new Set(texts.flatMap(t => ttsSplit(t)))].filter(mine), out = [];
  for (let i = 0; i < clips.length; i += BATCH) out.push(...await api.missing(clips.slice(i, i + BATCH), own));
  return { all: clips.length, out };
}
// uploaded items: always our own voice, so a lesson never changes speaker. Built-in ones already have a stored voice: only gaps.
const uploaded = [];
for (const { id } of await api.items()) uploaded.push(...await api.texts(id));
const { LESSONS, GRAMMAR } = loadBuiltins();
const builtin = [...LESSONS.flatMap(l => spokenTexts("lesson", l)), ...GRAMMAR.flatMap(u => spokenTexts("grammar", u))];
const a = await missing(uploaded, true), b = await missing(builtin, false), todo = [...new Set([...a.out, ...b.out])];
console.log(`part ${part}/${parts} · uploaded: ${a.out.length} of ${a.all} missing · built-in: ${b.out.length} of ${b.all} missing`);
if (dry || !todo.length) process.exit(0);

const { openEngine } = await import("./engine.mjs"), engine = await openEngine();
let saved = 0, unclear = 0, seconds = 0;
for (const clip of todo) {
  if (Date.now() > stopAt) { console.log("time is up: the rest next time"); break; }
  const said = await engine.say(clip);
  if (!said) { unclear++; continue; }
  await api.save(clip, said.bytes);
  saved++; seconds += said.seconds;
  if (saved % 50 === 0) console.log(`${saved}/${todo.length}`);
}
console.log(`saved ${saved} clips (${Math.round(seconds / 60)} min of speech) · not clear enough, left to the other voices: ${unclear}`);
