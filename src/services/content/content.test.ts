import type { Api, ApiResult } from "../contracts";
import { uploadedCard } from "./cards";
import { createContent as create, type ContentDeps } from "./content";

const createContent = (d: { api: Api } & Partial<ContentDeps>) => create({ accountReady: () => Promise.resolve(), remembered: () => false, ...d });

const catalog = { tracks: [{ id: "hp", name: "هاري" }], lessons: [{ id: "hp-01", track: "hp", lvl: "B1", title: "درس", minutes: 8 }] };

function fakeApi(routes: Record<string, ApiResult<unknown>>): Api {
  const get = (p: string) => Promise.resolve(routes[p] ?? { ok: false as const, status: 404, error: "not_found" });
  return { get: get as Api["get"], send: () => Promise.reject(new Error("no")), upload: () => Promise.resolve({ ok: false, status: 0, error: "unused" }), blob: () => Promise.reject(new Error("no")) };
}
const ok = (data: unknown) => ({ ok: true as const, status: 200, data });

test("catalog = built-in + uploaded lessons (built-in wins on the same id)", async () => {
  const c = createContent({ api: fakeApi({
    "/content/catalog.json": ok(catalog),
    "/api/content/catalog": ok({ items: [
      { id: "hp-01", kind: "lesson", track: "hp", level: "B1", title: "x", minutes: 5 },
      { id: "up-01", kind: "lesson", track: "hp", level: "B2", title: "مرفوع", minutes: 9, tier: "pro" },
      { id: "g-1", kind: "grammar" },
    ] }),
  }) });
  const got = await c.catalog();
  expect(got.lessons.map(l => [l.id, l.source, l.tier])).toEqual([["hp-01", "built-in", "free"], ["up-01", "uploaded", "pro"]]);
});

test("lesson: built-in is new format, uploaded is legacy, errors are codes", async () => {
  const c = createContent({ api: fakeApi({
    "/content/catalog.json": ok(catalog),
    "/content/lessons/hp-01.json": ok({ id: "hp-01" }),
    "/api/content/item/up-01": ok({ data: { id: "up-01" } }),
    "/api/content/item/pro-1": { ok: false, status: 403, error: "pro_required" },
  }) });
  expect(await c.lesson("hp-01")).toEqual({ ok: true, body: { format: "new", data: { id: "hp-01" } } });
  expect(await c.lesson("up-01")).toEqual({ ok: true, body: { format: "legacy", data: { id: "up-01" } } });
  expect(await c.lesson("pro-1")).toEqual({ ok: false, error: "pro_required" });
  expect(await c.lesson("nope")).toEqual({ ok: false, error: "not_found" });
});

test("uploadedCard skips non-lessons and malformed items", () => {
  expect(uploadedCard({ kind: "grammar" })).toBeNull();
  expect(uploadedCard({ kind: "lesson", id: "x" })).toBeNull();
});

test("uploaded tracks and grammar join the catalog; a broken server leaves the built-in content", async () => {
  const c = createContent({ api: fakeApi({
    "/content/catalog.json": ok(catalog),
    "/api/content/catalog": ok({ items: [{ id: "g-p-x", kind: "grammar", track: "nw", level: "B1", title: "قاعدة" }], tracks: [{ id: "nw", name: "جديد" }, { id: "hp", name: "x" }, {}] }),
  }) });
  const got = await c.catalog();
  expect(got.tracks.map(t => [t.id, t.name])).toEqual([["hp", "هاري"], ["nw", "جديد"]]);
  expect(got.grammar.map(g => [g.id, g.source])).toEqual([["g-p-x", "uploaded"]]);
  const offline = await createContent({ api: fakeApi({ "/content/catalog.json": ok(catalog) }) }).catalog();
  expect(offline.lessons).toHaveLength(1);
});

test("a remembered account that did not load yet is a connection problem, not «sign in»; preview headers are sent", async () => {
  const api = fakeApi({ "/content/catalog.json": ok(catalog), "/api/content/item/pro-1": { ok: false, status: 401, error: "sign_in" } });
  expect(await createContent({ api, remembered: () => true }).lesson("pro-1")).toEqual({ ok: false, error: "offline" });
  expect(await createContent({ api }).lesson("pro-1")).toEqual({ ok: false, error: "sign_in" });
  const get = vi.spyOn(api, "get");
  await createContent({ api, headers: { "x-admin-key": "k" } }).lesson("pro-1");
  expect(get).toHaveBeenLastCalledWith("/api/content/item/pro-1", { headers: { "x-admin-key": "k" } });
});
