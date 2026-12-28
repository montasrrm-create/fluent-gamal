// The wording of a successful upload: what was stored, what to tell the owner, and the notices that never block.
import type { JsonObject } from "../../core/http/request.ts";
import type { Services } from "../../container.ts";
import { previewUrl, publicUrl } from "./links.ts";

type Similar = Awaited<ReturnType<Services["library"]["similar"]>>;
type Uploaded = Awaited<ReturnType<Services["publishing"]["upsert"]>>;
const PREVIEW_NOTE = "Drafts open only in a browser that has the admin key: open the preview URL once with &key=<admin key> appended (it is remembered there).";
const TEXT_NOTE = "The server corrected these mechanical Arabic/English text issues before storing. Write them right next time: Arabic punctuation (، ؛ ؟) in Arabic sentences, Western digits, no <bdi>/dir/style/invisible marks (rule 13 in fluentvibes://content-rules).";

export const similarNotice = (found: Similar): JsonObject | null => found.similar
  ? { note: "Similar existing topics found. Tell the owner, then keep going as asked: this is NOT a reason to merge, replace or skip.",
    similar_tracks: found.similar_tracks, similar_items: found.similar_items, suggestions: found.suggestions } : null;

export function uploadAnswer(origin: string, { row, created, createdTrack, trackName, fixed, dryRun, unchanged }: Uploaded, similar: Similar | null): JsonObject {
  const { id, kind, status, tier, sort, track } = row, published = status === "published", notice = similar && similarNotice(similar);
  if (dryRun) return { ok: true, dry_run: true, saved: false, id, kind, would_create: created, status, tier, track, track_name: trackName,
    next: "Everything passes and NOTHING was saved. Send the same call without dry_run to save it.",
    ...(notice ? { similar_content: notice } : {}), ...(fixed ? { text_normalized: { ...fixed, note: TEXT_NOTE } } : {}) };
  const answer = { ok: true, verified: true, id, kind, created, status, published, tier, sort, track, track_name: trackName, ...(createdTrack ? { track_created: true } : {}),
    next: `Done: saved and verified, no other call is needed. Tell the owner it is ${published ? "published" : "a draft"} in the track "${trackName}"${published ? " and give them public_url" : ""}.`,
    preview_url: previewUrl(origin, kind, id),
    ...(published ? { public_url: publicUrl(origin, kind, id), topics_url: `${origin}/topics.html` } : { note: PREVIEW_NOTE }),
    ...(notice ? { similar_content: notice } : {}),
    ...(fixed ? { text_normalized: { ...fixed, note: TEXT_NOTE } } : {}) };
  return unchanged ? repeated(answer) : answer;
}
const repeated = (answer: JsonObject): JsonObject => ({ ...answer, already_done: true, message: "اتنفذ بالفعل",
  next: `Nothing was written: "${String(answer.id)}" is already stored exactly like this, in the track "${String(answer.track_name)}". Do not send it again.` });
