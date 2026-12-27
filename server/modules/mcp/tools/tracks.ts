import { refuseAll } from "../../../core/refusal.ts";
import { TRACK_ICONS } from "../../tracks/index.ts";
import { similarNotice } from "../notices.ts";
import { READ_ONLY, STR, type Tool } from "../tool.ts";

export const trackTools: Tool[] = [
  { name: "create_track", title: "Create a new track (section)",
    description: "Create a NEW track for a new independent learning subject (e.g. Call Center English, Business English, Interview Preparation). Every track is a Bit Skill: learners who finish it earn that skill (in their profile and on a PDF certificate), so give it a short English skill name. Every new subject gets its own track: never put it inside an existing one unless the owner explicitly asked. Create the track first, then upload its lessons/grammar units with ids '<track id>-p...' (lessons) or t:'<track id>' (grammar). Returns similarity warnings about existing tracks (they never block).",
    inputSchema: { type: "object", additionalProperties: false, required: ["id", "name"], properties: {
      id: STR("Unique id that says the subject: ONE readable lowercase English word, 2-12 letters/digits, no dash, e.g. callcenter, logic, phrasal (not an abbreviation like cc). It becomes the prefix of lesson ids (callcenter-p01) and never changes."),
      name: STR("Track name shown to learners, e.g. Call Center English."),
      skill: STR("The Bit Skill learners earn by finishing this track, in ENGLISH, 3-60 characters; printed on their certificate, e.g. \"Call Center English\" or \"Reading Technical Documentation\". Omit only when name is already that English skill."),
      desc: STR("One-line description shown under the name (Egyptian Arabic is fine)."),
      icon: STR(`Optional icon, one of: ${TRACK_ICONS.join(", ")}.`),
      color: STR("Optional #RRGGBB accent color. Omit = the server picks one."),
      order: { type: "integer", description: "Position among the extra tracks (after the built-in ones). Omit = last." },
      metadata: { type: "object", description: "Optional extra data (JSON object, small)." } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    run: async ({ services }, a) => {
      const track = await services.tracks.create(a);
      const similar = similarNotice(await services.library.similar(`${track.name} ${track.desc}`, { track: track.id }));
      const noSkill = typeof track.metadata?.skill !== "string";
      return { ok: true, verified: true, created: true, track,
        ...(noSkill ? { warning: "This track has no Bit Skill name (its name is not English). Call update_track with skill: a short ENGLISH name of the skill, e.g. \"Logic & Critical Thinking\". Learners see it in their profile and on their certificate." } : {}),
        next: `Upload its lessons with ids "${track.id}-p01", "${track.id}-p02"... (grammar units with t:"${track.id}"). Learners see the track once it has a published item.`,
        ...(similar ? { similar_content: similar } : {}) };
    } },
  { name: "get_track", title: "Get one track with its content",
    description: "One track (built-in or created) with its description and ALL its content: built-in lessons/grammar units and uploaded ones with status, tier and order, plus counts.",
    inputSchema: { type: "object", properties: { id: STR("Track id, e.g. cm or cc.") }, required: ["id"], additionalProperties: false }, annotations: READ_ONLY,
    run: async ({ services }, a) => ({ ok: true, ...await services.library.track(String(a.id)) }) },
  { name: "update_track", title: "Edit a created track",
    description: "Change the name, description, icon, color, order, Bit Skill name (skill) or metadata of a track made with create_track (built-in tracks cannot be edited here). Only the fields you send change. The id never changes.",
    inputSchema: { type: "object", additionalProperties: false, required: ["id"], properties: {
      id: STR("Track id."), name: STR("New name."), skill: STR("The Bit Skill earned by finishing the track, in ENGLISH, 3-60 characters (printed on the certificate)."), desc: STR("New description."), icon: STR("New icon name."), color: STR("New #RRGGBB color."),
      order: { type: "integer" }, metadata: { type: "object" } } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => ({ ok: true, verified: true, track: await services.tracks.update(a) }) },
  { name: "check_content_similarity", title: "Check overlap with existing tracks/content",
    description: "Before creating a track or content for a new subject: compares the subject with all tracks and all content (built-in too) and returns similar tracks and items with a score and the reason, plus suggestions. It is a WARNING tool: tell the owner about the overlap, then still do what the owner asked (similarity is never a reason to merge, replace or skip). The score is keyword based, so the answer also lists all_tracks (name, Bit Skill, description): read them and judge overlap by meaning yourself.",
    inputSchema: { type: "object", additionalProperties: false, required: ["topic"], properties: {
      topic: STR("The new subject / track name / lesson title, e.g. 'Call Center English B1'."),
      exclude_track: STR("Track id to ignore (e.g. the track you just created).") } },
    annotations: READ_ONLY,
    run: async ({ services }, { topic, exclude_track }) => {
      if (typeof topic !== "string" || topic.trim().length < 2) throw refuseAll(["topic: the new subject / title (at least 2 characters)"]);
      return { ok: true, topic, ...await services.library.similar(topic, { track: typeof exclude_track === "string" ? exclude_track : null }) };
    } },
];
