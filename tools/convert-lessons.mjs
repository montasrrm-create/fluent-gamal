// آخر تحديث: 2026-12-11
// Converts the built-in OLD lessons (data/*.js) to the new format and writes them where the new app reads them:
//   public/content/lessons/<id>.json   one lesson, validated by validateLesson (same rules as the app and MCP)
//   public/content/catalog.json        tracks + every lesson's card (id, track, level, title, minutes)
// Prints, per lesson, what failed validation and which old parts have no converter yet. Exit 1 = a lesson is invalid.
// Usage: npm run content:convert      (re-run after changing a converter or data/*.js; output is deterministic)
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import vm from "node:vm";
import { createServer } from "vite";

const FILES = ["tracks", "hp", "st", "br", "ps", "ai", "cm", "s2"];
const OUT = new URL("../public/content/", import.meta.url);

function loadOld() {
  const ctx = {};
  vm.createContext(ctx);
  const src = FILES.map(f => readFileSync(new URL(`../data/${f}.js`, import.meta.url), "utf8")).join("\n");
  vm.runInContext(`${src}\n;globalThis.__ = { LESSONS, TRACKS };`, ctx);
  return ctx.__;
}

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
try {
  const { fromLegacyLesson } = await vite.ssrLoadModule("/src/exercises/legacyLesson.ts");
  const { validateLesson } = await vite.ssrLoadModule("/src/exercises/validate.ts");
  const { LESSONS, TRACKS } = loadOld();
  rmSync(new URL("lessons/", OUT), { recursive: true, force: true });
  mkdirSync(new URL("lessons/", OUT), { recursive: true });
  const cards = [], bad = [], skippedAll = {};
  for (const old of LESSONS) {
    const { lesson, skipped } = fromLegacyLesson(old);
    skipped.forEach(k => { (skippedAll[k] ??= []).push(lesson.id); });
    const v = validateLesson(lesson);
    if (!v.ok) { bad.push(`${lesson.id}:\n  ${v.errors.slice(0, 8).join("\n  ")}`); continue; }
    writeFileSync(new URL(`lessons/${lesson.id}.json`, OUT), JSON.stringify(lesson, null, 1) + "\n");
    cards.push({ id: lesson.id, track: lesson.track, lvl: lesson.lvl, title: lesson.title, minutes: lesson.minutes, steps: lesson.steps.length });
  }
  const tracks = TRACKS.map(t => ({ id: t.id, name: t.name, desc: t.desc, emoji: t.emoji, color: t.color }));
  writeFileSync(new URL("catalog.json", OUT), JSON.stringify({ tracks, lessons: cards }, null, 1) + "\n");
  console.log(`${cards.length}/${LESSONS.length} lessons converted and valid`);
  for (const [k, ids] of Object.entries(skippedAll)) console.log(`no converter yet for "${k}" (${ids.length} lessons)`);
  if (bad.length) { console.error(`\n${bad.length} invalid:\n${bad.join("\n")}`); process.exitCode = 1; }
} finally {
  await vite.close();
}
