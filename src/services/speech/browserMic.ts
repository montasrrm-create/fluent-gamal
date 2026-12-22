// The real microphone behind recorder.ts: getUserMedia, MediaRecorder and a loudness meter. Browser globals only here.
import type { MediaRecorderLike, MicStream, MicWin } from "./recorder";

const TYPES = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg;codecs=opus"];
const CLEAN = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } };

function meter(stream: MicStream): ReturnType<MicWin["meter"]> {
  if (typeof AudioContext === "undefined") return null;
  const ctx = new AudioContext(), node = ctx.createAnalyser(), data = new Float32Array(node.fftSize);
  void ctx.resume();
  ctx.createMediaStreamSource(stream as MediaStream).connect(node);
  return {
    level: () => { node.getFloatTimeDomainData(data); return Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / data.length); },
    close: () => void ctx.close(),
  };
}

export function browserMic(): MicWin | undefined {
  const devices = (navigator as Partial<Navigator>).mediaDevices;
  if (!devices?.getUserMedia || typeof MediaRecorder === "undefined") return undefined;
  return {
    open: () => devices.getUserMedia(CLEAN),
    recorder: stream => {
      const mimeType = TYPES.find(t => MediaRecorder.isTypeSupported(t));
      return new MediaRecorder(stream as MediaStream, mimeType ? { mimeType } : {}) as MediaRecorderLike;
    },
    meter,
  };
}

export async function micAllowed(): Promise<boolean> {
  try { return (await navigator.permissions.query({ name: "microphone" as PermissionName })).state === "granted"; } catch { return false; }
}
