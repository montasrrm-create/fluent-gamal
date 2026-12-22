// آخر تحديث: 2026-12-22
// One hash of everything dist/ is built from. The build writes it to dist/build.json; `npm run check` compares it with
// the code, so a commit can never publish pages older than its source. Line endings do not count (Windows and Linux).
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ROOT = new URL("../", import.meta.url);
const INPUTS = ["src", "public", "package-lock.json", "tsconfig.json", "vite.config.ts", "tools/pages-plugin.ts", "tools/release-plugin.ts"];
const NOT_BUILT = /\.test\.tsx?$|\.md$|fixture|\/pages\/gallery\//;

const filesOf = path => {
  const full = fileURLToPath(new URL(path, ROOT));
  return statSync(full).isDirectory() ? readdirSync(full).flatMap(f => filesOf(`${path}/${f}`)) : [path];
};

export function sourceHash() {
  const hash = createHash("sha256");
  for (const path of INPUTS.flatMap(filesOf).filter(f => !NOT_BUILT.test(f)).sort()) {
    hash.update(path).update(readFileSync(new URL(path, ROOT)).toString("latin1").replaceAll("\r\n", "\n"));
  }
  return hash.digest("hex").slice(0, 16);
}
