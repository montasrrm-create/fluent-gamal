// The only code that calls fetch. Every call returns an ApiResult (never throws), with a timeout,
// the sign-in token when there is one, and the server's {error} code passed through as-is.
import type { Api, ApiResult } from "../contracts";

export interface ApiDeps {
  fetch: typeof fetch;
  /** current sign-in token, or null for guests */
  token: () => Promise<string | null>;
  /** navigator.onLine, so offline is told apart from a broken server */
  online: () => boolean;
}

const DEFAULT_TIMEOUT = 15000;

async function errorCode(r: Response): Promise<string> {
  try {
    const j = (await r.json()) as { error?: unknown };
    return typeof j.error === "string" ? j.error : `http_${r.status}`;
  } catch {
    return `http_${r.status}`;
  }
}

export function createApi(deps: ApiDeps): Api {
  async function call<T>(path: string, init: RequestInit, timeoutMs: number, read: (r: Response) => Promise<T>): Promise<ApiResult<T>> {
    const server = path.startsWith("/api/");               // the site's own files open offline and never need the account
    if (server && !deps.online()) return { ok: false, status: 0, error: "offline" };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const token = server ? await deps.token() : null;
      const headers = new Headers(init.headers);
      if (token) headers.set("authorization", `Bearer ${token}`);
      const r = await deps.fetch(path, { ...init, headers, signal: ctrl.signal });
      if (!r.ok) return { ok: false, status: r.status, error: await errorCode(r) };
      return { ok: true, status: r.status, data: await read(r) };
    } catch {
      return { ok: false, status: 0, error: ctrl.signal.aborted ? "timeout" : "network" };
    } finally {
      clearTimeout(timer);
    }
  }
  const json = <T>() => async (r: Response): Promise<T> => (r.status === 204 ? (null as T) : ((await r.json()) as T));
  return {
    get: <T>(path: string, o?: { timeoutMs?: number; headers?: Record<string, string> }) => call(path, { method: "GET", ...(o?.headers ? { headers: o.headers } : {}) }, o?.timeoutMs ?? DEFAULT_TIMEOUT, json<T>()),
    send: <T>(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown, o?: { timeoutMs?: number; keepalive?: boolean }) => call(path, {
      method, keepalive: o?.keepalive,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    }, o?.timeoutMs ?? DEFAULT_TIMEOUT, json<T>()),
    upload: <T>(path: string, file: Blob, o?: { timeoutMs?: number }) => call(path, {
      method: "POST", headers: { "content-type": (file.type || "audio/webm").split(";")[0] ?? "" }, body: file,
    }, o?.timeoutMs ?? DEFAULT_TIMEOUT, json<T>()),
    blob: (path, o) => call(path, { method: "GET" }, o?.timeoutMs ?? DEFAULT_TIMEOUT, r => r.blob()),
  };
}
