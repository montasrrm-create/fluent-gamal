// The voice (Kokoro 82M, Apache 2.0) and the ear that checks it (Moonshine tiny, MIT). Both run on an ordinary processor.
import { spawn } from "node:child_process";
import { KokoroTTS } from "kokoro-js";
import { pipeline } from "@huggingface/transformers";

export const VOICE = "af_heart";                                   // with the model name, RECORDED in recordings.service.ts
const PEAK = 0.45, QUIET = 0.01, EDGE_S = 0.08;

/** cut the silence around the words and bring every clip to the same loudness */
export function tidy(samples, hz) {
  const loud = i => Math.abs(samples[i]) > QUIET;
  let from = 0, to = samples.length - 1;
  while (from < to && !loud(from)) from++;
  while (to > from && !loud(to)) to--;
  const edge = Math.round(EDGE_S * hz), part = samples.slice(Math.max(0, from - edge), Math.min(samples.length, to + 2 * edge));
  const peak = part.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  return peak ? part.map(x => x * PEAK / peak) : part;
}
/** raw samples → MP3, the same shape as the clips the app already plays (mono, 48 kb/s) */
const mp3 = (samples, hz) => new Promise((done, fail) => {
  const p = spawn("ffmpeg", ["-loglevel", "error", "-f", "f32le", "-ar", hz, "-ac", "1", "-i", "-", "-codec:a", "libmp3lame", "-b:a", "48k", "-write_xing", "0", "-id3v2_version", "0", "-f", "mp3", "-"]);
  const out = []; p.stdout.on("data", d => out.push(d)); p.on("error", fail);
  p.on("close", code => (code ? fail(new Error("ffmpeg " + code)) : done(Buffer.concat(out))));
  p.stdin.end(Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength));
});
function at16k(samples, hz) {                                      // the ear hears 16 kHz, and needs a moment of silence at the end
  const step = hz / 16000, out = new Float32Array(Math.floor(samples.length / step) + 9600);
  for (let i = 0; i < out.length - 9600; i++) out[i] = samples[Math.round(i * step)] ?? 0;
  return out;
}
const words = s => new Set(s.toLowerCase().replace(/[^a-z' ]/g, " ").split(/\s+/).filter(Boolean));
/** did the ear catch at least a third of the words? (names and slang are often written another way) */
export function understood(text, heard) {
  const said = [...words(text)], got = words(heard);
  return said.length < 3 || said.filter(w => got.has(w)).length >= said.length / 3;
}

export async function openEngine() {
  const voice = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "cpu" });
  const ear = await pipeline("automatic-speech-recognition", "onnx-community/moonshine-tiny-ONNX", { dtype: "q8", device: "cpu" });
  return {
    /** → {bytes, seconds}, or null when the words did not come out clearly */
    async say(text) {
      const { audio, sampling_rate: hz } = await voice.generate(text, { voice: VOICE }), samples = tidy(audio, hz);
      const { text: heard } = await ear(at16k(samples, hz));
      return understood(text, heard) ? { bytes: await mp3(samples, hz), seconds: samples.length / hz } : null;
    },
  };
}
