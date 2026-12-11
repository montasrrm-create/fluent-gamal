// Fetches a sentence's clip from /api/tts through Api.blob and caches it. Never throws: null = use the device voice.
// - ai_quota: the daily AI allowance is used up (resets 00:00 UTC). Only NEW clips need it, so the next sentences still
//   ask the server (stored clips keep the natural voice); logged once per UTC day.
// - offline: nothing logged, nothing remembered.  - 400/413: that text is refused for good (cached as null).
// - anything else: the server counts as down for a minute (device voice meanwhile), logged.
import type { Api, ErrLog } from "../contracts";
import { createClipCache } from "./cache";
import { padTail } from "./pad";

export const TTS_KEEP = 300;
export const DOWN_MS = 60000;

export interface LoaderDeps {
  api: Api;
  log: ErrLog;
  urls: { create(b: Blob): string; revoke(url: string): void };
  now: () => number;
}

export interface Loader { load(text: string): Promise<string | null> }

const nextUtcMidnight = (now: number) => { const d = new Date(now); d.setUTCHours(24, 0, 0, 0); return d.getTime(); };

export function createLoader(d: LoaderDeps): Loader {
  const cache = createClipCache(TTS_KEEP, u => d.urls.revoke(u));
  let downUntil = 0, quotaUntil = 0;

  function failed(t: string, code: string, status: number): null {
    if (status === 400 || status === 413) return null;                 // stays cached: same answer next time
    cache.delete(t);
    if (code === "offline") return null;
    if (code === "ai_quota") {
      if (d.now() >= quotaUntil) { quotaUntil = nextUtcMidnight(d.now()); d.log.log("tts_quota", "new sentences use the device voice until 00:00 UTC"); }
      return null;
    }
    downUntil = d.now() + DOWN_MS;
    d.log.log("tts_failed", status ? `HTTP ${status}` : code);
    return null;
  }

  async function fetchClip(t: string): Promise<string | null> {
    try {
      const r = await d.api.blob(`/api/tts?text=${encodeURIComponent(t)}`);
      if (!r.ok) return failed(t, r.error, r.status);
      if (!/audio/.test(r.data.type)) return failed(t, "not_audio", r.status);
      return d.urls.create(await padTail(r.data));
    } catch (e) {
      return failed(t, e instanceof Error ? e.message : "error", 0);
    }
  }

  return {
    load(t) {
      const hit = cache.get(t);
      if (hit) return hit;
      if (!t || d.now() < downUntil) return Promise.resolve(null);
      const p = fetchClip(t);
      cache.set(t, p);
      return p;
    },
  };
}
