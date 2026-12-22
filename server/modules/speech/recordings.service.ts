// Clips recorded ahead of time by our own free voice (tools/voice, run by GitHub every night) and kept for good.
// They are served before anything the AI company makes, so an uploaded lesson has ONE voice and costs no daily allowance.
import { badRequest, HttpError, notFound } from "../../core/http/errors.ts";
import type { GeneratedService } from "../generated/index.ts";
import { spokenTexts } from "./spoken.ts";
import { clipKeys, speakable, type ClipKeys } from "./tts.text.ts";

/** part of every key: another engine or voice records everything again, beside the old clips */
export const RECORDED = { model: "kokoro-82m-v1.0", voice: "af_heart" };
export const MAX_CLIPS = 300, MAX_BYTES = 600_000;
const MIN_BYTES = 500;

export const recordedKeys = (origin: string, text: string): Promise<ClipKeys> => clipKeys(origin, RECORDED.model, RECORDED.voice, text);

export interface RecordingsDeps {
  store: GeneratedService;
  /** a published item, or null */
  item: (id: string) => Promise<{ kind: string; data: unknown } | null>;
  /** the AI company's voice: its clips count too when any voice will do */
  other: { model: string; voice: string };
}
const isMp3 = (b: Uint8Array) => (b[0] === 0xff && ((b[1] ?? 0) & 0xe0) === 0xe0) || (b[0] === 0x49 && b[1] === 0x44 && b[2] === 0x33);

export const recordingsService = ({ store, item, other }: RecordingsDeps) => ({
  /** what a learner can hear in this item */
  async texts(id: string): Promise<string[]> {
    const found = await item(id);
    if (!found) throw notFound("No published item with this id.");
    return spokenTexts(found.kind, found.data);
  },
  /** which of these sentences have no stored clip yet. own = only our recordings count */
  async missing(clips: unknown, own: boolean): Promise<string[]> {
    if (!Array.isArray(clips) || clips.length > MAX_CLIPS) throw badRequest("bad_clips");
    const texts = [...new Set(clips.map(c => speakable(typeof c === "string" ? c : "")))];
    const keys = await Promise.all(texts.map(async t => {
      const ours = (await recordedKeys("", t)).store;
      return own ? [ours] : [ours, (await clipKeys("", other.model, other.voice, t)).store];
    }));
    const stored = await store.which(keys.flat());
    return texts.filter((_, i) => !(keys[i] ?? []).some(k => stored.has(k)));
  },
  async save(raw: string | undefined, bytes: Uint8Array): Promise<void> {
    const text = speakable(raw);
    if (bytes.byteLength > MAX_BYTES) throw new HttpError(413, "too_long");
    if (bytes.byteLength < MIN_BYTES || !isMp3(bytes)) throw badRequest("not_mp3");
    if (!await store.put((await recordedKeys("", text)).store, "tts", bytes)) throw new HttpError(503, "not_saved");
  },
});
export type RecordingsService = ReturnType<typeof recordingsService>;
