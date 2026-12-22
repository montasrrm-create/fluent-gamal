// The site's addresses: src/pages/<name>/index.html is served and built as /<name>.html, and pages/home as /index.html
// (links people already have keep working). Also the <head> every page shares, written once.
import { existsSync, readdirSync, renameSync, rmSync } from "node:fs";
import type { HtmlTagDescriptor, Plugin } from "vite";

const HOME = "home";
const NOT_FOUND = "404";
/** opened in development only, never published */
export const DEV_ONLY = ["gallery"];

/** page names: every folder with an index.html (folders starting with _ are shared code) */
export const pageNames = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory() && !d.name.startsWith("_") && existsSync(`${dir}/${d.name}/index.html`)).map(d => d.name);

const meta = (name: string, content: string): HtmlTagDescriptor => ({ tag: "meta", attrs: { name, content } });
const link = (attrs: Record<string, string | boolean>): HtmlTagDescriptor => ({ tag: "link", attrs });

/** In the first seconds after a release a server may still miss a new file, and the page would stay without its look or
 *  its code. One reload (at most once a minute, only online) gets it; it must run before any of those files is asked for. */
const RETRY = `addEventListener("error",function(e){var t=e.target,u=t&&(t.href||t.src)||"";if(!/\\/assets\\//.test(u)||!navigator.onLine)return;
try{if(Date.now()-(+sessionStorage.fv_retry||0)<6e4)return;sessionStorage.fv_retry=Date.now()}catch(x){return}setTimeout(function(){location.reload()},1500)},true)`;

const HEAD: HtmlTagDescriptor[] = [
  { tag: "script", children: RETRY, injectTo: "head-prepend" },
  meta("theme-color", "#12142A"),
  meta("apple-mobile-web-app-title", "FluentVibes"),
  meta("mobile-web-app-capable", "yes"),
  meta("apple-mobile-web-app-capable", "yes"),
  meta("apple-mobile-web-app-status-bar-style", "black-translucent"),
  link({ rel: "manifest", href: "/manifest.webmanifest" }),
  link({ rel: "icon", href: "/icons/fv-192.png", type: "image/png" }),
  link({ rel: "apple-touch-icon", href: "/icons/fv-apple-180.png" }),
  link({ rel: "preconnect", href: "https://fonts.googleapis.com" }),
  link({ rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: true }),
  link({ rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Readex+Pro:wght@400;500;600;700&display=swap" }),
];

export function sitePages(dir: string, outDir: string): Plugin {
  const names = pageNames(dir);
  let building = false;
  return {
    name: "site-pages",
    configResolved(c) { building = c.command === "build" && !c.build.ssr; },
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const [path = "", query] = (req.url ?? "").split("?");
        const name = path === "/" || path === "/index.html" ? HOME : /^\/([a-z0-9]+)(?:\.html)?$/.exec(path)?.[1];
        if (name && names.includes(name)) req.url = `/src/pages/${name}/index.html${query ? `?${query}` : ""}`;
        next();
      });
    },
    transformIndexHtml: () => HEAD,
    closeBundle() {
      const built = `${outDir}/src/pages`;
      if (!building || !existsSync(built)) return;
      for (const n of names.filter(x => !DEV_ONLY.includes(x))) renameSync(`${built}/${n}/index.html`, `${outDir}/${n === HOME ? "index" : n}.html`);
      rmSync(`${outDir}/src`, { recursive: true });
      if (!existsSync(`${outDir}/${NOT_FOUND}.html`)) throw new Error("no 404 page: unknown addresses would show the home page");
    },
  };
}
