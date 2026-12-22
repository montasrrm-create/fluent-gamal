// Bundles the router (Hono) into server/vendor/hono.gen.js, so the host needs no "npm install" to run the server.
//   npm run vendor        after changing the version of hono in package.json
import { build } from "vite";
import { fileURLToPath } from "node:url";

const at = p => fileURLToPath(new URL(p, import.meta.url));
await build({ configFile: false, logLevel: "warn", publicDir: false,
  build: { outDir: at("../server/vendor"), emptyOutDir: false, minify: false, target: "es2022",
    lib: { entry: at("../node_modules/hono/dist/index.js"), formats: ["es"], fileName: () => "hono.gen.js" } } });
