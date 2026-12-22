// آخر تحديث: 2026-12-22
// Builds the files the app downloads from content/ (the single source, in the shape lessons are uploaded in):
//   public/content/lessons/<id>.json   one lesson, validated by validateLesson (same rules as the app and MCP)
//   public/content/grammar/<id>.json   one grammar unit (schema/grammar)
//   public/content/placement.json      the level test's questions
//   public/content/catalog.json        tracks + every lesson's and unit's card; lessons in the recommended order
// Prints, per lesson, what failed validation and which old parts have no converter yet. Exit 1 = something is invalid.
// Usage: npm run content:convert      (re-run after changing a converter or anything in content/; output is deterministic)
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { createServer } from "vite";
import { loadBuiltins } from "../scripts/lib/builtins.mjs";

const OUT = new URL("../public/content/", import.meta.url);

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
  const old = loadBuiltins();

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
  const lessons = old.LESSONS.flatMap(lessonCard), grammar = old.GRAMMAR.flatMap(unitCard);
  const tracks = old.TRACKS.map(t => ({ id: t.id, name: t.name, desc: t.desc, color: t.color, icon: t.icon, ...(t.explicit ? { explicit: true } : {}) }));
  const bank = PlacementBank.safeParse(old.PLACEMENT);
  if (bank.success) write("placement.json", bank.data); else bad.push(`placement: ${bank.error.message}`);
  write("catalog.json", { tracks, lessons, grammar });
  console.log(`${lessons.length}/${old.LESSONS.length} lessons, ${grammar.length}/${old.GRAMMAR.length} grammar units, ${bank.data?.length ?? 0} placement questions`);
  for (const [k, ids] of Object.entries(skippedAll)) console.log(`no converter yet for "${k}" (${ids.length} lessons)`);
} finally {
  await vite.close();
}
if (bad.length) { console.error(`\n${bad.length} invalid:\n${bad.join("\n")}`); process.exitCode = 1; }
