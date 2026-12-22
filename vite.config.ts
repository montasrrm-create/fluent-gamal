// Build + dev server + unit tests (Vitest) in one config. See docs/ARCHITECTURE.md for the folder map.
import { defineConfig } from "vitest/config";
import type { Plugin } from "vite";
import preact from "@preact/preset-vite";
import { fileURLToPath } from "node:url";
import pkg from "./package.json" with { type: "json" };
import { pageNames, sitePages } from "./tools/pages-plugin";

const at = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const SRC = at("./src/").replace(/\\/g, "/");

/** __FILE__ → "exercises/gaps/View.tsx": the source path of the file, for data-src on component roots */
const sourcePath = (): Plugin => ({
  name: "source-path",
  enforce: "pre",
  transform(code, id) {
    const file = id.replace(/\\/g, "/").split("?")[0] ?? "";
    if (!file.startsWith(SRC) || !code.includes("__FILE__")) return null;
    return code.replaceAll("__FILE__", JSON.stringify(file.slice(SRC.length)));
  },
});

const PAGES = at("./src/pages"), OUT = at("./dist");
const pages = Object.fromEntries(pageNames(PAGES).map(n => [n, `${PAGES}/${n}/index.html`]));

export default defineConfig({
  plugins: [sourcePath(), preact(), sitePages(PAGES, OUT)],
  resolve: {
    alias: {
      "@schema": at("./src/schema"),
      "@exercises": at("./src/exercises"),
      "@services": at("./src/services"),
      "@ui": at("./src/ui"),
      "@features": at("./src/features"),
    },
  },
  define: { __BUILD__: JSON.stringify(pkg.version) },
  css: { modules: { localsConvention: "camelCaseOnly" } },
  build: { outDir: "dist", sourcemap: true, rollupOptions: { input: pages } },          // source maps: an error in production points to the .ts/.tsx line
  test: {
    globals: true,
    environment: "happy-dom",
    include: ["src/**/*.test.{ts,tsx}"],
    pool: "threads",
  },
});
