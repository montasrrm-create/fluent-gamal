// Validates the BUILT-IN lessons (data/*.js) with the same rules as uploaded ones.
// Usage: node scripts/check-lessons.mjs [track ...]   e.g. node scripts/check-lessons.mjs hp ps
// Built-in quirks are mapped first: id gets "-p" form, lvl from `level`, string order items are skipped.
import { loadBuiltins } from "./gen-builtin-ids.mjs";
import { validateLesson } from "../server/modules/authoring/index.ts";

const only = process.argv.slice(2);
const { LESSONS } = loadBuiltins();
let bad = 0, n = 0;
for (const L of LESSONS) {
  const tr = L.id.split("-")[0];
  if (only.length && !only.includes(tr)) continue;
  n++;
  const c = JSON.parse(JSON.stringify(L));
  c.id = tr + "-p" + L.id.split("-")[1];
  c.lvl = ["A1", "A2", "B1", "B2"].includes(c.lvl) ? c.lvl : (c.level || "B1").slice(0, 2);
  delete c.level;
  if (Array.isArray(c.order)) c.order = c.order.filter(o => typeof o !== "string");
  if (c.order && !c.order.length) delete c.order;
  const r = validateLesson(c);
  const miss = [!L.skill && "skill", !(L.translate && L.translate.length) && "translate"].filter(Boolean);
  if (!r.ok || miss.length) { bad++; console.log(`\n${L.id}:${miss.length ? " missing " + miss.join(", ") : ""}`); r.errors.forEach(e => console.log("  - " + e)); }
}
console.log(`\n${n - bad}/${n} lessons OK`);
process.exit(bad ? 1 : 0);
