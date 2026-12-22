// Build + dev server + unit tests (Vitest) in one config. See docs/ARCHITECTURE.md for the folder map.
import { defineConfig } from "vitest/config";
import type { Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import pkg from "./package.json" with { type: "json" };
import { DEV_ONLY, pageNames, sitePages } from "./tools/pages-plugin.ts";
import { stampRelease } from "./tools/release-plugin.ts";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const SRC = at("./src/").replace(/\\/g, "/");

/** __FILE__ → "exercises/gaps/View.tsx": the source path of the file, for data-src on component roots */
const sourcePath = (): Plugin => ({
  name: "source-path",
  enforce: "pre",
  transform(code, id) {
    const file = id.replace(/\\/g, "/").split("?")[0] ?? "";
    if (!file.startsWith(SRC) || !code.includes("__FILE__")) return null;
    return { code: code.replaceAll("__FILE__", JSON.stringify(file.slice(SRC.length))), map: null };
  },
});

const PAGES = at("./src/pages"), OUT = resolve(process.env["DIST"] ?? at("./dist"));   // DIST: build somewhere else, to test without touching dist/
const pages = Object.fromEntries(pageNames(PAGES).filter(n => !DEV_ONLY.includes(n)).map(n => [n, `${PAGES}/${n}/index.html`]));

export default defineConfig({
  plugins: [sourcePath(), react(), sitePages(PAGES, OUT), stampRelease(OUT)],
  resolve: {
    alias: {
      "@schema": at("./src/schema"),
      "@exercises": at("./src/exercises"),
      "@services": at("./src/services"),
      "@ui": at("./src/ui"),
      "@features": at("./src/features"),
      // the listening engine without its graphics-card part: half the size (Cloudflare Pages refuses files over 25 MB)
      "onnxruntime-web/webgpu": "onnxruntime-web/wasm",
    },
  },
  define: { __BUILD__: JSON.stringify(pkg.version) },
  css: { modules: { localsConvention: "camelCaseOnly" } },
  // the build is the same for the same code, so a production error is read by rebuilding that commit with --sourcemap
  build: { outDir: OUT, emptyOutDir: true, rollupOptions: { input: pages } },
  test: {
    globals: true,
    environment: "happy-dom",
    include: ["src/**/*.test.{ts,tsx}"],
    pool: "threads",
  },
});
