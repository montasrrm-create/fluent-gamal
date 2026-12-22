// dist/_headers and dist/_redirects, the two files Cloudflare Pages reads, understood the same way here.
export interface HeaderRule { match: RegExp; headers: [string, string][] }
export interface Redirect { match: RegExp; to: string; status: number }

const pattern = (path: string): RegExp =>
  new RegExp(`^${path.split("*").map(part => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join("(.*)")}$`);
const lines = (text: string) => text.split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith("#"));

export function parseHeaders(text: string): HeaderRule[] {
  const rules: HeaderRule[] = [];
  for (const line of lines(text)) {
    if (!/^\s/.test(line)) { rules.push({ match: pattern(line.trim()), headers: [] }); continue; }
    const at = line.indexOf(":");
    if (at > 0) rules.at(-1)?.headers.push([line.slice(0, at).trim().toLowerCase(), line.slice(at + 1).trim()]);
  }
  return rules;
}
export const parseRedirects = (text: string): Redirect[] => lines(text).flatMap(line => {
  const [from, to, status] = line.trim().split(/\s+/);
  return from && to ? [{ match: pattern(from), to, status: Number(status ?? 302) }] : [];
});
export function redirectFor(rules: Redirect[], path: string): { to: string; status: number } | null {
  for (const { match, to, status } of rules) {
    const found = match.exec(path);
    if (found) return { to: to.replace(":splat", found[1] ?? ""), status };
  }
  return null;
}
