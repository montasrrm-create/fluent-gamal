// Where lessons come from. Built-in lessons are static files already in the new format (public/content/,
// made by tools/convert-lessons.mjs); uploaded lessons come from /api/content in the OLD format and are converted by
// the caller (conversion belongs to exercises, a layer above services). Never throws: errors are codes the page shows.
import { Catalog, LessonCard } from "@schema/catalog";
import type { Api } from "../contracts";

export type ContentError = "not_found" | "sign_in" | "pro_required" | "offline" | "bad_data";

/** a lesson body: already new ("lesson") or old and still to convert ("legacy") */
export type LessonBody = { format: "lesson"; data: unknown } | { format: "legacy"; data: Record<string, unknown> };

export interface Content {
  catalog(): Promise<Catalog>;
  lesson(id: string): Promise<{ ok: true; body: LessonBody } | { ok: false; error: ContentError }>;
}

const BUILT_IN = "/content";

interface Uploaded { id?: unknown; kind?: unknown; track?: unknown; level?: unknown; title?: unknown; minutes?: unknown; tier?: unknown }

/** an uploaded catalog item → a lesson card, or null when it is not a lesson / is malformed */
export function uploadedCard(i: Uploaded): LessonCard | null {
  if (i.kind !== "lesson") return null;
  const r = LessonCard.safeParse({ id: i.id, track: i.track, lvl: i.level, title: i.title, minutes: i.minutes, tier: i.tier === "pro" ? "pro" : "free", source: "uploaded" });
  return r.success ? r.data : null;
}

const errorOf = (code: string, status: number): ContentError =>
  code === "sign_in" || code === "pro_required" || code === "not_found" ? code : status === 404 ? "not_found" : "offline";

export function createContent({ api }: { api: Api }): Content {
  let builtIn: Promise<Catalog> | null = null;
  const loadBuiltIn = () => (builtIn ??= api.get<unknown>(`${BUILT_IN}/catalog.json`).then(r => {
    const c = r.ok ? Catalog.safeParse(r.data) : null;
    if (!c?.success) builtIn = null;            // try again next time (offline at first load)
    return c?.success ? c.data : { tracks: [], lessons: [] };
  }));

  return {
    async catalog() {
      const [base, up] = await Promise.all([loadBuiltIn(), api.get<{ items?: Uploaded[] }>("/api/content/catalog")]);
      const extra = up.ok ? (up.data.items ?? []).map(uploadedCard).filter((c): c is LessonCard => c !== null) : [];
      const known = new Set(base.lessons.map(l => l.id));
      return { tracks: base.tracks, lessons: [...base.lessons, ...extra.filter(c => !known.has(c.id))] };
    },
    async lesson(id) {
      const base = await loadBuiltIn();
      if (base.lessons.some(l => l.id === id)) {
        const r = await api.get<unknown>(`${BUILT_IN}/lessons/${encodeURIComponent(id)}.json`);
        return r.ok ? { ok: true, body: { format: "lesson", data: r.data } } : { ok: false, error: errorOf(r.error, r.status) };
      }
      const r = await api.get<{ data?: unknown }>(`/api/content/item/${encodeURIComponent(id)}`);
      if (!r.ok) return { ok: false, error: errorOf(r.error, r.status) };
      const data = r.data.data;
      return data && typeof data === "object" && !Array.isArray(data)
        ? { ok: true, body: { format: "legacy", data: data as Record<string, unknown> } }
        : { ok: false, error: "bad_data" };
    },
  };
}
