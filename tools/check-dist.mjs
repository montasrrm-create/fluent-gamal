// آخر تحديث: 2026-12-22
// dist/ is what visitors get (Cloudflare Pages serves it as it is), so it must be built from the code beside it.
import { existsSync, readFileSync } from "node:fs";
import { sourceHash } from "./source-hash.mjs";

const file = new URL("../dist/build.json", import.meta.url);
const built = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).source : "nothing";
if (built !== sourceHash()) { console.error("dist/ is older than the code: run `npm run build` and commit dist/"); process.exit(1); }
console.log("dist/ is up to date");
