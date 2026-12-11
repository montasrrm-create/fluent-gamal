// Build + dev server + unit tests (Vitest) in one config. See docs/ARCHITECTURE.md for the folder map.
import { defineConfig } from "vitest/config";
import type { Plugin } from "vite";
import preact from "@preact/preset-vite";
import { fileURLToPath } from "node:url";
import { readdirSync, existsSync } from "node:fs";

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

/** every page of the rebuild: src/pages/<name>/index.html (folders starting with _ are shared code, not pages) */
const pages = Object.fromEntries(
  readdirSync(at("./src/pages"), { withFileTypes: true })
    .filter(d => d.isDirectory() && !d.name.startsWith("_") && existsSync(at(`./src/pages/${d.name}/index.html`)))
    .map(d => [d.name, at(`./src/pages/${d.name}/index.html`)]),
);

export default defineConfig({
  plugins: [sourcePath(), preact()],
  resolve: {
    alias: {
      "@schema": at("./src/schema"),
      "@exercises": at("./src/exercises"),
      "@services": at("./src/services"),
      "@ui": at("./src/ui"),
      "@features": at("./src/features"),
    },
  },
  css: { modules: { localsConvention: "camelCaseOnly" } },
  build: { outDir: "dist", sourcemap: true, rollupOptions: { input: pages } },          // source maps: an error in production points to the .ts/.tsx line
  test: {
    globals: true,
    environment: "happy-dom",
    include: ["src/**/*.test.{ts,tsx}"],
    pool: "threads",
  },
});
