/// <reference types="vite/client" />
/** path of the current source file relative to src/, replaced at build time (vite plugin "source-path").
 *  Every component root carries data-src={__FILE__} so Inspect on any element shows the file that drew it. */
declare const __FILE__: string;
/** the app version (package.json), sent with error reports */
declare const __BUILD__: string;

declare module "*.module.css" {
  const classes: Readonly<Record<string, string>>;
  export default classes;
}
