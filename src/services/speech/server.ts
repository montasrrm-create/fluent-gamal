// The server side of the microphone: is transcription offered now, and a recording → text (POST /api/stt).
import type { Api, ListenError } from "../contracts";
import type { Transcriber } from "./speech";

const REASONS: Record<string, ListenError> = { offline: "network", network: "network", timeout: "network" };
const UPLOAD_MS = 30000;

export function serverTranscriber(api: Api): Transcriber {
  let asked: Promise<boolean> | null = null;
  const ask = async () => {
    const r = await api.get<{ available?: boolean }>("/api/stt", { timeoutMs: 5000 });
    if (!r.ok) asked = null;                                       // not known yet: ask again next time
    return r.ok && r.data.available === true;
  };
  return {
    ready: () => (asked ??= ask()),
    async transcribe(blob) {
      const r = await api.upload<{ text?: string }>("/api/stt", blob, { timeoutMs: UPLOAD_MS });
      if (r.ok) return { text: r.data.text ?? "" };
      return { error: REASONS[r.error] ?? "server" };
    },
  };
}
