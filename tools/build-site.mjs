// Builds dist/: exactly what visitors may download (the site), never the source, tests or node_modules.
//   npm run build:site
import { cpSync, readdirSync, rmSync } from "node:fs";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)), out = `${root}dist/`;

const FOLDERS = ["css", "js", "data", "icons"], FILES = ["manifest.webmanifest", "sw.js", "_headers", "_redirects"];
const present = new Set(readdirSync(root));
rmSync(out, { recursive: true, force: true });
execSync("npm run build", { cwd: root, stdio: "inherit" });                             // the new pages (src/pages) → dist/
for (const name of [...present].filter(f => FOLDERS.includes(f) || FILES.includes(f) || f.endsWith(".html"))) cpSync(root + name, out + name, { recursive: true });
console.log(`dist/ ready: ${readdirSync(out).join(", ")}`);
