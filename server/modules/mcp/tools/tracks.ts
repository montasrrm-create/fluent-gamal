import { refuseAll } from "../../../core/refusal.ts";
import { alreadyDone } from "../../repeats/index.ts";
import { TRACK_ICONS } from "../../tracks/index.ts";
import { similarNotice } from "../notices.ts";
import { AGAIN, READ_ONLY, STR, type Tool } from "../tool.ts";

export const trackTools: Tool[] = [
  { name: "create_track", title: "Create a new track (section)",
    description: "Create the track of a NEW subject: every new subject gets its own track, never an existing one unless the owner asked. A track is a Bit Skill on the certificate. Then upload its items with ids '<id>-p01' (grammar: t:'<id>').",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "name"], properties: {
      id: STR("ONE readable lowercase English word, 2-12 letters/digits, not an abbreviation, e.g. callcenter. Never changes."),
      name: STR("Name learners see (Egyptian Arabic)."),
      skill: STR("The skill in ENGLISH, 3-60 characters, printed on the certificate. Needed unless name is already it."),
      desc: STR("One line under the name."),
      icon: STR(`Optional icon, one of: ${TRACK_ICONS.join(", ")}.`),
      color: STR("Optional #RRGGBB."),
      order: { type: "integer", description: "Position among extra tracks. Omit = last." },
      metadata: { type: "object" }, again: AGAIN } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => {
      const same = (await services.tracks.book()).created.find(t => t.id === a.id && typeof a.name === "string" && t.name === a.name.trim());
      if (same) return { ...alreadyDone({ ok: true, created: false, track: same }, same.created_at),
        next: `This track already exists: do not create another one. Upload its items with ids "${same.id}-p01" (grammar: t:"${same.id}").` };
      const track = await services.tracks.create(a);
      const similar = similarNotice(await services.library.similar(`${track.name} ${track.desc}`, { track: track.id }));
      const noSkill = typeof track.metadata?.skill !== "string";
      return { ok: true, verified: true, created: true, track,
        ...(noSkill ? { warning: "This track has no Bit Skill name (its name is not English). Call update_track with skill: a short ENGLISH name of the skill, e.g. \"Logic & Critical Thinking\". Learners see it in their profile and on their certificate." } : {}),
        next: `Upload its lessons with ids "${track.id}-p01", "${track.id}-p02"... (grammar units with t:"${track.id}"). Learners see the track once it has a published item.`,
        ...(similar ? { similar_content: similar } : {}) };
    } },
  { name: "get_track", title: "Get one track with its content",
    description: "One track with all its content (built-in and uploaded) and counts.",
    inputSchema: { type: "object", properties: { id: STR("Track id, e.g. cm or cc.") }, required: ["id"], additionalProperties: false }, annotations: READ_ONLY,
    run: async ({ services }, a) => ({ ok: true, ...await services.library.track(String(a.id)) }) },
  { name: "update_track", title: "Edit a created track",
    description: "Edit a track made with create_track. Only the fields sent change; the id never does.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: {
      id: STR("Track id."), name: STR("New name."), skill: STR("Skill name in ENGLISH, 3-60 characters."), desc: STR("New description."), icon: STR("New icon name."), color: STR("New #RRGGBB color."),
      order: { type: "integer" }, metadata: { type: "object" } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => ({ ok: true, verified: true, track: await services.tracks.update(a) }) },
  { name: "check_content_similarity", title: "Check overlap with existing tracks/content",
    description: "Before a new subject: similar tracks and items (words and Arabic/English synonyms) plus every track's skill to judge by meaning. A warning only: tell the owner, then do what was asked.",
    inputSchema: { type: "object", additionalProperties: false, required: ["topic"], properties: {
      topic: STR("The new subject / track name / lesson title, e.g. 'Call Center English B1'."),
      exclude_track: STR("Track id to ignore (e.g. the track you just created)."),
      include_all_tracks: { type: "boolean", description: "true = every track with its description (as list_tracks)." } } },
    annotations: READ_ONLY,
    run: async ({ services }, { topic, exclude_track, include_all_tracks }) => {
      if (typeof topic !== "string" || topic.trim().length < 2) throw refuseAll(["topic: the new subject / title (at least 2 characters)"]);
      return { ok: true, topic, next: "A new subject gets its OWN track (create_track), even when an existing one looks close; use an existing track only if the owner asked for it.",
        ...await services.library.similar(topic, { track: typeof exclude_track === "string" ? exclude_track : null }, include_all_tracks === true) };
    } },
];
