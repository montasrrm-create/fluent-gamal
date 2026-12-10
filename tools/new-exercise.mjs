// آخر تحديث: 2026-12-11
// npm run new:exercise <type> "<الاسم بالعربي>"
// Creates src/exercises/<type>/ from tools/templates/exercise/ and refreshes the registry. Then fill every TODO.
import { cpSync, readdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";

const [type, name = type] = process.argv.slice(2);
if (!type || !/^[a-z][a-z0-9-]*$/.test(type)) { console.error('usage: npm run new:exercise <type> "<Arabic name>"  (type: lowercase, digits, dashes)'); process.exit(1); }
const dest = new URL(`../src/exercises/${type}/`, import.meta.url);
if (existsSync(dest)) { console.error(`src/exercises/${type} already exists`); process.exit(1); }

const pascal = type.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
cpSync(new URL("./templates/exercise/", import.meta.url), dest, { recursive: true });
for (const f of readdirSync(dest)) {
  const u = new URL(f, dest);
  writeFileSync(u, readFileSync(u, "utf8").replaceAll("__TYPE__", type).replaceAll("__NAME__", name)
    .replaceAll("__Pascal__", pascal).replaceAll("__DATE__", new Date().toISOString().slice(0, 10)));
}
execFileSync(process.execPath, [new URL("./gen-registry.mjs", import.meta.url).pathname.replace(/^\/(\w:)/, "$1")], { stdio: "inherit" });
console.log(`src/exercises/${type}/ created. Fill the TODOs, then: npm run check`);
