// Fills in the built service worker: the release (a hash of everything it keeps) and the list of files to keep, so a
// phone that opened the app once can open every page offline.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import type { Plugin } from "vite";
import { sourceHash } from "./source-hash.mjs";

const EMPTY = 'const RELEASE = "dev", FILES = [];';

export function stampRelease(outDir: string): Plugin {
  let building = false;
  return {
    name: "stamp-release",
    configResolved(c) { building = c.command === "build" && !c.build.ssr; },
    closeBundle: {
      sequential: true,
      order: "post",
      handler() {
        const sw = `${outDir}/sw.js`;
        if (!building || !existsSync(sw)) return;
        const pages = readdirSync(outDir).filter(f => f.endsWith(".html") && f !== "404.html").sort();
        const assets = readdirSync(`${outDir}/assets`).filter(f => /\.(js|css)$/.test(f) && !f.startsWith("worker-")).sort();   // the listening engine is fetched only by who asks for it
        const content = readdirSync(`${outDir}/content`, { recursive: true, encoding: "utf8" }).map(f => f.replaceAll("\\", "/")).filter(f => f.endsWith(".json")).sort();
        const text = [...pages, ...content.map(f => `content/${f}`)].map(f => readFileSync(`${outDir}/${f}`, "utf8")).join("");
        const release = createHash("sha256").update(text).update(assets.join()).digest("hex").slice(0, 10);
        const files = [...pages.map(p => (p === "index.html" ? "/" : `/${p.replace(".html", "")}`)), ...content.map(f => `/content/${f}`), ...assets.map(a => `/assets/${a}`)];
        const code = readFileSync(sw, "utf8");
        if (!code.includes(EMPTY)) throw new Error("sw.js: the line the build fills in is missing");
        writeFileSync(`${outDir}/build.json`, `${JSON.stringify({ release, source: sourceHash() })}\n`);
        writeFileSync(sw, code.replace(EMPTY, `const RELEASE = ${JSON.stringify(release)}, FILES = ${JSON.stringify(files)};`));
      },
    },
  };
}
