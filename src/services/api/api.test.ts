import { createApi } from "./api";

const deps = (f: typeof fetch, online = true, token: string | null = "T") => ({ fetch: f, online: () => online, token: () => Promise.resolve(token) });

test("ok json, token header, error code passthrough", async () => {
  const f = vi.fn((_u: RequestInfo | URL, init?: RequestInit) => {
    expect(new Headers(init?.headers).get("authorization")).toBe("Bearer T");
    return Promise.resolve(new Response(JSON.stringify({ a: 1 }), { status: 200 }));
  });
  expect(await createApi(deps(f as typeof fetch)).get("/api/x")).toEqual({ ok: true, status: 200, data: { a: 1 } });
  const bad = vi.fn(() => Promise.resolve(new Response(JSON.stringify({ error: "ai_off" }), { status: 503 })));
  expect(await createApi(deps(bad as typeof fetch)).send("POST", "/api/stt", {})).toEqual({ ok: false, status: 503, error: "ai_off" });
});

test("offline, network failure, timeout, no token", async () => {
  const never = vi.fn((_u: RequestInfo | URL, init?: RequestInit) => new Promise<Response>((_, rej) => init?.signal?.addEventListener("abort", () => rej(new Error("abort")))));
  expect(await createApi(deps(never as typeof fetch, false)).get("/api/x")).toEqual({ ok: false, status: 0, error: "offline" });
  expect(await createApi(deps(() => Promise.reject(new Error("x")))).get("/x")).toEqual({ ok: false, status: 0, error: "network" });
  expect(await createApi(deps(never as typeof fetch)).get("/api/x", { timeoutMs: 10 })).toEqual({ ok: false, status: 0, error: "timeout" });
  const f = vi.fn((_u: RequestInfo | URL, init?: RequestInit) => {
    expect(new Headers(init?.headers).has("authorization")).toBe(false);
    return Promise.resolve(new Response(null, { status: 204 }));
  });
  expect(await createApi(deps(f as typeof fetch, true, null)).send("DELETE", "/x")).toEqual({ ok: true, status: 204, data: null });
});

test("the site's own files: asked for offline too (the service worker has them), and never with the account", async () => {
  const f = vi.fn((_u: RequestInfo | URL, init?: RequestInit) => {
    expect(new Headers(init?.headers).has("authorization")).toBe(false);
    return Promise.resolve(new Response("[1]"));
  });
  expect(await createApi(deps(f as typeof fetch, false)).get("/content/x.json")).toEqual({ ok: true, status: 200, data: [1] });
});
