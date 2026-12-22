// Cloudflare's per-data-center cache as a small port, so services do not touch platform globals.
export interface EdgeCache { match(key: string): Promise<Response | undefined>; put(key: string, res: Response): Promise<void> }

export function platformCache(): EdgeCache | null {
  const caches = (globalThis as { caches?: { default?: EdgeCache } }).caches;
  return caches?.default ?? null;
}
/** dev hosts only: "x-skip-edge: 1" ignores the edge copy, to prove the permanent copy works */
export const isDevHost = (url: string): boolean => /^dev\./.test(new URL(url).hostname);
export const skipsEdge = (request: Request): boolean => isDevHost(request.url) && request.headers.get("x-skip-edge") === "1";
