import { normalizeContent } from "../../authoring/index.ts";
import { authoringGuide, KINDS } from "../../authoring/index.ts";
import type { ContentFilter } from "../../content/index.ts";
import { previewUrl } from "../links.ts";
import { ID, READ_ONLY, STR, type Tool } from "../tool.ts";

export const readingTools: Tool[] = [
  { name: "get_authoring_guide", title: "Authoring guide (call first)",
    description: "CALL THIS FIRST. Returns the full schema and rules for lessons, grammar units (tests/exams are grammar units with mixed items) and reading articles (every word tappable), labs (a real job solved from real documentation), the house style (Egyptian Arabic explanations, original stories, A2-B1, no emoji, allowed HTML) and one complete real example of each. Writing one kind only? Pass kind (lesson, grammar, article or lab) and get just that format and example, much shorter.",
    inputSchema: { type: "object", additionalProperties: false, properties: { kind: { type: "string", enum: [...KINDS], description: "Only this kind's format and example. Omit for all four." } } }, annotations: READ_ONLY,
    run: async ({ services, origin }, { kind }) => authoringGuide(origin, (await services.tracks.book()).created.map(({ id, name, desc }) => ({ id, name, desc })), KINDS.find(k => k === kind)) },
  { name: "list_tracks", title: "List tracks",
    description: "All tracks (themes): the built-in ones and the ones created with create_track, each with its built-in lessons/grammar units and the uploaded ones (titles + status), so you do not repeat a topic. Call before creating anything.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false }, annotations: READ_ONLY,
    run: ({ services }) => services.library.overview() },
  { name: "list_content", title: "List uploaded content",
    description: "Uploaded (AI-authored) lessons, grammar units, reading articles and labs with status (draft/published), tier (free/pro), order, and their track's id, name and Bit Skill. Filters are optional.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      kind: { type: "string", enum: ["lesson", "grammar", "article", "lab"] }, track: STR("Track id, e.g. hp"), status: { type: "string", enum: ["draft", "published"] } } },
    annotations: READ_ONLY,
    run: async ({ services }, { kind, track, status }) => {
      const [items, book] = await Promise.all([services.curation.list({ kind, track, status } as ContentFilter), services.tracks.book()]);
      // the track's clear name and skill next to its id: a model reading "cc" alone cannot tell what it is (docs/decisions/0011)
      return { count: items.length, items: items.map(i => ({ ...i, track_name: book.nameOf(i.track), track_skill: book.skillOf(i.track) })) };
    } },
  { name: "get_content", title: "Get one uploaded item",
    description: "Full stored object of an uploaded lesson, grammar unit, article or lab (drafts included), e.g. to edit it and upload again.",
    inputSchema: { type: "object", properties: { id: ID }, required: ["id"], additionalProperties: false }, annotations: READ_ONLY,
    run: async ({ services, origin }, a) => {
      const row = await services.curation.get(String(a.id));
      return { ...row, data: normalizeContent(JSON.parse(row.data) as unknown).data, preview_url: previewUrl(origin, row.kind, row.id) };
    } },
];
