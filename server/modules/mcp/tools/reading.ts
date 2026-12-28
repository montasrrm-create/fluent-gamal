import { normalizeContent } from "../../authoring/index.ts";
import { authoringGuide, KINDS } from "../../authoring/index.ts";
import { fold, type ContentFilter } from "../../content/index.ts";
import { previewUrl } from "../links.ts";
import { ID, READ_ONLY, STR, type Tool } from "../tool.ts";

/** a page number a model sent, as a whole number of at least `min` */
const whole = (v: unknown, min: number): number => Math.max(min, Math.floor(Number(v)) || 0);

export const readingTools: Tool[] = [
  { name: "get_authoring_guide", title: "Authoring guide (call first)",
    description: "CALL THIS FIRST: the rules, the house style, the exact format of lesson, grammar unit/test, article and lab, and one real example of each. Pass kind for one format only (shorter).",
    inputSchema: { type: "object", additionalProperties: false, properties: { kind: { type: "string", enum: [...KINDS], description: "Omit for all four." } } }, annotations: READ_ONLY,
    run: async ({ services, origin }, { kind }) => authoringGuide(origin, (await services.tracks.book()).created.map(({ id, name, desc }) => ({ id, name, desc })), KINDS.find(k => k === kind)) },
  { name: "list_tracks", title: "List tracks",
    description: "Every track: id, name, skill and how many items it has (built-in, published, draft). Call before creating anything. Titles: list_content or get_track.",
    inputSchema: { type: "object", additionalProperties: false, properties: { detail: { type: "boolean", description: "true = also descriptions and every item (very long)." } } }, annotations: READ_ONLY,
    run: ({ services }, { detail }) => services.library.overview(detail === true || detail === "true") },
  { name: "list_content", title: "List uploaded content",
    description: "Uploaded lessons, grammar units, articles and labs with status, tier, order and track. The list is long: narrow it with query or track, and/or send summary:true or limit.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      kind: { type: "string", enum: ["lesson", "grammar", "article", "lab"] }, track: STR("Track id, e.g. hp"), status: { type: "string", enum: ["draft", "published"] },
      query: STR("Words to find in id, title or track (Arabic or English)."), summary: { type: "boolean", description: "true = only id, kind, track, title, status." },
      limit: { type: "integer", description: "Items per page. Omit = all." }, offset: { type: "integer", description: "Items to skip (next_offset of the last page)." } } },
    annotations: READ_ONLY,
    run: async ({ services }, { kind, track, status, query, summary, limit, offset }) => {
      const [items, book] = await Promise.all([services.curation.list({ kind, track, status } as ContentFilter), services.tracks.book()]);
      // the track's clear name and skill next to its id: a model reading "cc" alone cannot tell what it is (docs/decisions/0011)
      const named = items.map(i => ({ ...i, track_name: book.nameOf(i.track), track_skill: book.skillOf(i.track) }));
      const words = typeof query === "string" ? fold(query).split(" ").filter(Boolean) : [];
      const found = words.length ? named.filter(i => { const text = fold(`${i.id} ${i.title} ${i.track} ${i.track_name ?? ""} ${i.track_skill ?? ""}`); return words.every(w => text.includes(w)); }) : named;
      const from = whole(offset, 0), page = found.slice(from, limit === undefined ? undefined : from + whole(limit, 1));
      const next = from + page.length < found.length ? { next_offset: from + page.length } : {};
      return { count: page.length, total: found.length, ...next,
        items: summary === true ? page.map(({ id, kind: k, track: t, title, status: s }) => ({ id, kind: k, track: t, title, status: s })) : page };
    } },
  { name: "get_content", title: "Get one uploaded item",
    description: "Full stored object of an uploaded lesson, grammar unit, article or lab (drafts included), e.g. to edit it and upload again.",
    inputSchema: { type: "object", properties: { id: ID }, required: ["id"], additionalProperties: false }, annotations: READ_ONLY,
    run: async ({ services, origin }, a) => {
      const row = await services.curation.get(String(a.id));
      return { ...row, data: normalizeContent(JSON.parse(row.data) as unknown).data, preview_url: previewUrl(origin, row.kind, row.id) };
    } },
];
