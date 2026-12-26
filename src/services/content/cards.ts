// Uploaded catalog items (/api/content/catalog) → the same cards the built-in content has. Malformed ones are dropped.
import { ArticleCard, GrammarCard, LabCard, LessonCard, type Catalog, type Track } from "@schema/catalog";

export interface Uploaded { id?: unknown; kind?: unknown; track?: unknown; level?: unknown; title?: unknown; minutes?: unknown; tier?: unknown }
export interface UploadedCatalog { items?: Uploaded[]; tracks?: unknown[] }

const base = (i: Uploaded) => ({ id: i.id, track: i.track, lvl: i.level, title: i.title, tier: i.tier === "pro" ? "pro" : "free", source: "uploaded" });

export function uploadedCard(i: Uploaded): LessonCard | null {
  if (i.kind !== "lesson") return null;
  const r = LessonCard.safeParse({ ...base(i), minutes: i.minutes ?? 8 });
  return r.success ? r.data : null;
}

export function uploadedUnit(i: Uploaded): GrammarCard | null {
  if (i.kind !== "grammar") return null;
  const r = GrammarCard.safeParse(base(i));
  return r.success ? r.data : null;
}

export function uploadedArticle(i: Uploaded): ArticleCard | null {
  if (i.kind !== "article") return null;
  const r = ArticleCard.safeParse({ ...base(i), minutes: i.minutes ?? 4 });
  return r.success ? r.data : null;
}

export function uploadedLab(i: Uploaded): LabCard | null {
  if (i.kind !== "lab") return null;
  const r = LabCard.safeParse({ ...base(i), minutes: i.minutes ?? 20 });
  return r.success ? r.data : null;
}

/** a track the owner created on the server; a new one gets the default colour */
function uploadedTrack(t: unknown): Track[] {
  const x = t && typeof t === "object" ? (t as Record<string, unknown>) : {};
  const text = (v: unknown) => (typeof v === "string" ? v : "");
  return text(x["id"]) && text(x["name"])
    ? [{ id: text(x["id"]), name: text(x["name"]), desc: text(x["desc"]), color: text(x["color"]) || "#9FA8FF", icon: text(x["icon"]), ...(text(x["skill"]) ? { skill: text(x["skill"]) } : {}), ...(x["explicit"] === true ? { explicit: true } : {}) }]
    : [];
}

/** built-in + uploaded; a built-in id always wins */
export function mergeCatalog(builtIn: Catalog, up: UploadedCatalog): Catalog {
  const items = up.items ?? [], some = <T,>(x: T | null): x is T => x !== null;
  const join = <T extends { id: string }>(own: T[], extra: T[]) => {
    const known = new Set(own.map(x => x.id));
    return [...own, ...extra.filter(x => !known.has(x.id))];
  };
  return {
    tracks: join(builtIn.tracks, (up.tracks ?? []).flatMap(uploadedTrack)),
    lessons: join(builtIn.lessons, items.map(uploadedCard).filter(some)),
    grammar: join(builtIn.grammar, items.map(uploadedUnit).filter(some)),
    articles: join(builtIn.articles, items.map(uploadedArticle).filter(some)),
    labs: join(builtIn.labs, items.map(uploadedLab).filter(some)),
  };
}
