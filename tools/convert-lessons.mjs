// آخر تحديث: 2026-12-22
// Builds the files the app downloads from content/ (the single source, in the shape lessons are uploaded in):
//   public/content/lessons/<id>.json   one lesson, validated by validateLesson (same rules as the app and MCP)
//   public/content/grammar/<id>.json   one grammar unit (schema/grammar)
//   public/content/catalog.json        tracks + every lesson's and unit's card; lessons in the recommended order
// Prints, per lesson, what failed validation and which old parts have no converter yet. Exit 1 = something is invalid.
// Usage: npm run content:convert      (re-run after changing a converter or anything in content/; output is deterministic)
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { createServer } from "vite";
import { loadBuiltins } from "../scripts/lib/builtins.mjs";

const OUT = new URL("../public/content/", import.meta.url);

const ready = [];   // written together at the end, only when everything is valid: a refused lesson never disappears from the site
const write = (path, value) => ready.push([path, JSON.stringify(value, null, 1) + "\n"]);
const fresh = dir => { rmSync(new URL(dir, OUT), { recursive: true, force: true }); mkdirSync(new URL(dir, OUT), { recursive: true }); };

const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const bad = [], skippedAll = {};
try {
  const { fromLegacyLesson } = await vite.ssrLoadModule("/src/exercises/legacyLesson.ts");
  const { validateLesson } = await vite.ssrLoadModule("/src/exercises/validate.ts");
  const { unitFromLegacy } = await vite.ssrLoadModule("/src/exercises/_drill/legacyUnit.ts");
  const { practiceCounts } = await vite.ssrLoadModule("/src/exercises/_player/practice.ts");
  const old = loadBuiltins();
  // W6: an Arabic line must not end with a few English words and then «.»/«:» (the server drops such a mark on upload)
  const { englishEndings } = await vite.ssrLoadModule("/server/modules/authoring/text/normalize.ts");
  const w6 = [], scan = (v, at) => typeof v === "string" ? englishEndings(v).forEach(([, line]) => w6.push(`${at}: …${line.slice(-50)}`))
    : Array.isArray(v) ? v.forEach((x, i) => scan(x, `${at}[${i}]`)) : v && typeof v === "object" ? Object.entries(v).forEach(([k, x]) => k !== "code" && scan(x, `${at}.${k}`)) : null;
  for (const [what, list] of Object.entries(old)) if (Array.isArray(list)) list.forEach((x, i) => scan(x, `${what}[${i}]`));
  if (w6.length) bad.push(`W6: ${w6.length} Arabic line(s) end with English + «.»/«:» (drop the mark or end the line in Arabic):\n  ${w6.slice(0, 10).join("\n  ")}`);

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

  const lessons = old.LESSONS.flatMap(lessonCard), grammar = old.GRAMMAR.flatMap(unitCard);
  const tracks = old.TRACKS.map(t => ({ id: t.id, name: t.name, skill: t.skill, desc: t.desc, color: t.color, icon: t.icon, ...(t.explicit ? { explicit: true } : {}) }));
  write("catalog.json", { tracks, lessons, grammar });
  if (!bad.length) {
    fresh("lessons/");
    fresh("grammar/");
    for (const [path, text] of ready) writeFileSync(new URL(path, OUT), text);
  }
  console.log(`${lessons.length}/${old.LESSONS.length} lessons, ${grammar.length}/${old.GRAMMAR.length} grammar units`);
  for (const [k, ids] of Object.entries(skippedAll)) console.log(`no converter yet for "${k}" (${ids.length} lessons)`);
} finally {
  await vite.close();
}
if (bad.length) { console.error(`\n${bad.length} invalid (nothing was written):\n${bad.join("\n")}`); process.exitCode = 1; }
