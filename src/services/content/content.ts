// Where everything to learn comes from. Built-in content is static files already in the new format (public/content/,
// made by tools/convert-lessons.mjs); uploaded content comes from /api/content in the OLD format and is converted by
// the caller (conversion belongs to exercises, a layer above services). Never throws: errors are codes the page shows.
import { Catalog } from "@schema/catalog";
import { PlacementBank, type PlacementItem } from "@schema/placement";
import type { Api, ApiResult } from "../contracts";
import { mergeCatalog, type UploadedCatalog } from "./cards";

export type ContentError = "not_found" | "sign_in" | "pro_required" | "offline" | "bad_data";
/** a body: already new ("new") or old and still to convert ("legacy") */
export type Body = { format: "new"; data: unknown } | { format: "legacy"; data: Record<string, unknown> };
export type BodyResult = { ok: true; body: Body } | { ok: false; error: ContentError };

export interface Content {
  /** one request per page view; built-in cards still come when the server is unreachable */
  catalog(): Promise<Catalog>;
  lesson(id: string): Promise<BodyResult>;
  grammar(id: string): Promise<BodyResult>;
  /** the level test's questions; [] when they could not load */
  placement(): Promise<PlacementItem[]>;
}

export interface ContentDeps {
  api: Api;
  /** resolves when the account is known (an uploaded body may need it) */
  accountReady: () => Promise<void>;
  /** signed in on this device but the sign-in service did not answer */
  remembered: () => boolean;
  /** admin preview (preview.ts) */
  headers?: Record<string, string> | undefined;
}

const BASE = "/content";
const EMPTY: Catalog = { tracks: [], lessons: [], grammar: [] };

const errorOf = (code: string, status: number): ContentError =>
  code === "sign_in" || code === "pro_required" || code === "not_found" ? code : status === 404 ? "not_found" : "offline";

const fileBody = (r: ApiResult<unknown>): BodyResult =>
  (r.ok ? { ok: true, body: { format: "new", data: r.data } } : { ok: false, error: errorOf(r.error, r.status) });

export function createContent(d: ContentDeps): Content {
  let builtIn: Promise<Catalog> | null = null, whole: Promise<Catalog> | null = null;
  const loadBuiltIn = () => (builtIn ??= d.api.get<unknown>(`${BASE}/catalog.json`).then(r => {
    const c = r.ok ? Catalog.safeParse(r.data) : null;
    if (!c?.success) builtIn = null;            // try again next time (offline at first load)
    return c?.success ? c.data : EMPTY;
  }));

  async function uploaded(id: string): Promise<BodyResult> {
    await d.accountReady();
    const r = await d.api.get<{ data?: unknown }>(`/api/content/item/${encodeURIComponent(id)}`, d.headers ? { headers: d.headers } : undefined);
    if (!r.ok) {
      const error = errorOf(r.error, r.status);
      return { ok: false, error: error === "sign_in" && d.remembered() ? "offline" : error };   // a connection problem, not "sign in"
    }
    const data = r.data.data;
    return data && typeof data === "object" && !Array.isArray(data)
      ? { ok: true, body: { format: "legacy", data: data as Record<string, unknown> } }
      : { ok: false, error: "bad_data" };
  }

  const body = async (kind: "lessons" | "grammar", id: string): Promise<BodyResult> =>
    ((await loadBuiltIn())[kind].some(x => x.id === id)
      ? fileBody(await d.api.get<unknown>(`${BASE}/${kind}/${encodeURIComponent(id)}.json`))
      : uploaded(id));

  return {
    catalog: () => (whole ??= Promise.all([loadBuiltIn(), d.api.get<UploadedCatalog>("/api/content/catalog")]).then(([base, up]) => {
      if (!up.ok || !base.lessons.length) whole = null;
      return mergeCatalog(base, up.ok ? up.data : {});
    })),
    lesson: id => body("lessons", id),
    grammar: id => body("grammar", id),
    async placement() {
      const r = await d.api.get<unknown>(`${BASE}/placement.json`), bank = r.ok ? PlacementBank.safeParse(r.data) : null;
      return bank?.success ? bank.data : [];
    },
  };
}
