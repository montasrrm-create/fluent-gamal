// A recording → what the engine hears: 16 kHz, one channel, with a moment of silence at the end (without it the last word is lost).
export const HZ = 16000, TAIL_S = 0.6;

export async function toSamples(blob: Blob): Promise<Float32Array> {
  const ctx = new AudioContext();
  try {
    const sound = await ctx.decodeAudioData(await blob.arrayBuffer());
    const out = new OfflineAudioContext(1, Math.ceil((sound.duration + TAIL_S) * HZ), HZ), source = out.createBufferSource();
    source.buffer = sound; source.connect(out.destination); source.start();
    return (await out.startRendering()).getChannelData(0);
  } finally { void ctx.close(); }
}
