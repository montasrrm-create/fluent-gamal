// One logged failure: cleaning, cutting and grouping. Pure.
// Privacy: no learner text is ever logged; admin keys and tokens are hidden wherever they appear (hideSecrets).
import { sha256hex } from "../../core/crypto/encoding.ts";
import { isObject } from "../../core/http/request.ts";

export type Source = "client" | "server";
export interface ErrorEvent {
  source: Source; code: string; msg: string | null; stack: string | null; page: string | null; n: number;
  dev: string | null; ua: string | null; ver: string | null; at: string;
}
const CUT = { code: 60, msg: 300, stack: 1500, page: 200, ua: 200, ver: 40, dev: 40, where: 200 };
const WEEK = 7 * 864e5;

/** the admin key inside an MCP address, and any key or token in a link or a header → * */
export const hideSecrets = (text: string): string => text
  .replace(/(\/mcp\/)[^\s/?#"'<>)*]+/g, "$1*")
  .replace(/([?&](?:key|token|auth|code|access_token|id_token)=)[^&\s"'<>)#]+/gi, "$1*")
  .replace(/(\bBearer\s+)[\w.~+/=-]{8,}/gi, "$1*");

function cut(v: unknown, max: number): string | null {
  // eslint-disable-next-line no-control-regex -- control characters are exactly what is removed here
  return v == null ? null : hideSecrets(String(v)).replace(/[\u0000-\u0008\u000b-\u001f]/g, " ").slice(0, max) || null;
}
/** page path without secrets: drops key= (admin key) and token-like params */
export function cleanPage(page: unknown): string | null {
  if (!page) return null;
  try {
    const u = new URL(String(page), "https://x.invalid");
    for (const k of [...u.searchParams.keys()]) if (/^(key|token|auth|code)$/i.test(k)) u.searchParams.delete(k);
    return cut(u.pathname + u.search, CUT.page);
  } catch { return null; }
}
/** same problem → same group: numbers, ids and long hex/urls in the message are blurred */
export async function fingerprint(source: string, code: string, msg: string | null, page: string | null): Promise<string> {
  const blurred = (msg ?? "").toLowerCase()
    .replace(/https?:\/\/\S+/g, "<url>").replace(/\b[0-9a-f]{8,}\b/g, "<id>").replace(/\d+/g, "<n>").slice(0, 160);
  const path = (page ?? "").split("?")[0] ?? "";
  return (await sha256hex([source, code, blurred, path].join("|"))).slice(0, 16);
}
/** the event's own time, unless the device clock is far off */
function timeOf(at: unknown): string {
  const t = typeof at === "string" ? Date.parse(at) : NaN;
  return new Date(Number.isNaN(t) || Math.abs(Date.now() - t) > WEEK ? Date.now() : t).toISOString();
}
export function toEvent(e: unknown, source: Source): ErrorEvent | null {
  if (!isObject(e)) return null;
  const code = cut(e.code, CUT.code);
  if (!code || !/^[a-z0-9_.:-]+$/i.test(code)) return null;
  const n = Number.isInteger(e.n) && (e.n as number) > 0 ? Math.min(e.n as number, 1000) : 1;
  return { source, code, msg: cut(e.msg, CUT.msg), stack: cut(e.stack, CUT.stack), n,
    page: source === "server" ? cut(e.page, CUT.where) : cleanPage(e.page),
    dev: cut(e.dev, CUT.dev), ua: cut(e.ua, CUT.ua), ver: cut(e.ver, CUT.ver), at: timeOf(e.at) };
}
