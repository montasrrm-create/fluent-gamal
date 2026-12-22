// Every JSON answer of the API goes through here: same headers, never cached unless asked.
export function json(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers } });
}
export const PUBLIC_MINUTE = { "cache-control": "public, max-age=60" };
