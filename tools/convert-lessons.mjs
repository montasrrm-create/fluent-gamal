// آخر تحديث: 2026-12-22
// Converts the built-in OLD content (data/*.js) to the new format and writes it where the new app reads it:
//   public/content/lessons/<id>.json   one lesson, validated by validateLesson (same rules as the app and MCP)
//   public/content/grammar/<id>.json   one grammar unit (schema/grammar)
//   public/content/placement.json      the level test's questions
//   public/content/catalog.json        tracks + every lesson's and unit's card; lessons in the recommended order
// Prints, per lesson, what failed validation and which old parts have no converter yet. Exit 1 = something is invalid.
// Usage: npm run content:convert      (re-run after changing a converter or data/*.js; output is deterministic)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import vm from "node:vm";
import { createServer } from "vite";

const FILES = ["tracks", "hp", "st", "br", "ps", "ai", "cm", "s2", "grammar", "why", "placement"];
const TRACK_ICON = { hp: "wand-sparkles", st: "briefcase-business", br: "mic-vocal", ps: "brain", ai: "bot", cm: "messages-square", sl: "flame", mk: "target" };
const OUT = new URL("../public/content/", import.meta.url);

function loadOld() {
  const ctx = {};
  vm.createContext(ctx);
  const src = FILES.map(f => readFileSync(new URL(`../data/${f}.js`, import.meta.url), "utf8")).join("\n");
  vm.runInContext(`${src}\n;globalThis.__ = { LESSONS, TRACKS, GRAMMAR, ORDER, PLACEMENT };`, ctx);
  return ctx.__;
}
const write = (path, value) => writeFileSync(new URL(path, OUT), JSON.stringify(value, null, 1) + "\n");
const fresh = dir => { rmSync(new URL(dir, OUT), { recursive: true, force: true }); mkdirSync(new URL(dir, OUT), { recursive: true }); };

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const bad = [], skippedAll = {};
try {
  const { fromLegacyLesson } = await vite.ssrLoadModule("/src/exercises/legacyLesson.ts");
  const { validateLesson } = await vite.ssrLoadModule("/src/exercises/validate.ts");
  const { unitFromLegacy } = await vite.ssrLoadModule("/src/exercises/_drill/legacyUnit.ts");
  const { practiceCounts } = await vite.ssrLoadModule("/src/exercises/_player/practice.ts");
  const { PlacementBank } = await vite.ssrLoadModule("/src/schema/placement.ts");
  const old = loadOld();

  const lessonCard = raw => {
    const { lesson, skipped } = fromLegacyLesson(raw);
    skipped.forEach(k => { (skippedAll[k] ??= []).push(lesson.id); });
    const v = validateLesson(lesson);
    if (!v.ok) { bad.push(`${lesson.id}:\n  ${v.errors.slice(0, 8).join("\n  ")}`); return []; }
    write(`lessons/${lesson.id}.json`, lesson);
    return [{ id: lesson.id, track: lesson.track, lvl: lesson.lvl, title: lesson.title, minutes: lesson.minutes, counts: practiceCounts(lesson) }];
  };
  const unitCard = raw => {
    const r = unitFromLegacy(raw);
    if (!r.ok) { bad.push(`${raw.id}:\n  ${r.errors.slice(0, 8).join("\n  ")}`); return []; }
    write(`grammar/${r.unit.id}.json`, r.unit);
    return [{ id: r.unit.id, track: r.unit.track, lvl: r.unit.lvl, title: r.unit.title, titleEn: r.unit.titleEn, items: r.unit.items.length }];
  };

  fresh("lessons/");
  fresh("grammar/");
  const byId = new Map(old.LESSONS.map(l => [l.id, l]));
  const ordered = [...new Set([...old.ORDER, ...byId.keys()])].map(id => byId.get(id)).filter(Boolean);
  const lessons = ordered.flatMap(lessonCard), grammar = old.GRAMMAR.flatMap(unitCard);
  const tracks = old.TRACKS.map(t => ({ id: t.id, name: t.name, desc: t.desc, color: t.color, icon: TRACK_ICON[t.id], ...(t.explicit ? { explicit: true } : {}) }));
  const bank = PlacementBank.safeParse(JSON.parse(JSON.stringify(old.PLACEMENT)));
  if (bank.success) write("placement.json", bank.data); else bad.push(`placement: ${bank.error.message}`);
  write("catalog.json", { tracks, lessons, grammar });
  console.log(`${lessons.length}/${old.LESSONS.length} lessons, ${grammar.length}/${old.GRAMMAR.length} grammar units, ${bank.data?.length ?? 0} placement questions`);
  for (const [k, ids] of Object.entries(skippedAll)) console.log(`no converter yet for "${k}" (${ids.length} lessons)`);
} finally {
  await vite.close();
}
if (bad.length) { console.error(`\n${bad.length} invalid:\n${bad.join("\n")}`); process.exitCode = 1; }
