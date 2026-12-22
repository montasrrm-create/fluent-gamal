// Admin preview of drafts: open a page once with ?key=<admin key> (kept on this browser, removed from the address so
// it never stays in the history), then ?preview=1 on a draft. The server checks the key on every request.
import type { Store } from "../contracts";

const KEY = "fluent_admin_key";

export interface PageAddress { href(): string; replace(url: string): void }

/** @returns the headers of a preview request, or undefined for everyone else */
export function previewHeaders(store: Store, page: PageAddress): Record<string, string> | undefined {
  const url = new URL(page.href()), key = url.searchParams.get("key");
  if (key) {
    store.writeText(KEY, key);
    url.searchParams.delete("key");
    page.replace(url.pathname + url.search + url.hash);
  }
  const saved = url.searchParams.get("preview") === "1" ? store.readText(KEY) : null;
  return saved ? { "x-admin-key": saved } : undefined;
}
