// The voice clips (MP3) end right on the last sound, and browsers drop the final frame or two (more when slowed down),
// which clipped the end of words. So every clip gets ~0.3 s of silent frames in its own format; unknown formats as-is.

const KBPS: Record<number, number[]> = { 1: [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320], 2: [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160] };
const HZ: Record<number, number[]> = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };

/** MPEG version (3 = MPEG-1, 2 = MPEG-2, 0 = MPEG-2.5) of a Layer III frame header, or null */
function mp3Version(h: Uint8Array): number | null {
  const [b0 = 0, b1 = 0] = h;
  const ver = (b1 >> 3) & 3, layer = (b1 >> 1) & 3;
  if (h.length < 4 || b0 !== 0xff || (b1 & 0xe0) !== 0xe0 || layer !== 1 || ver === 1) return null;
  return ver;
}

/** bit rate (bits/s) and sample rate (Hz) from the header's third byte; 0 = reserved/free */
function rates(ver: number, b2: number): { br: number; hz: number } {
  return { br: (KBPS[ver === 3 ? 1 : 2]?.[b2 >> 4] ?? 0) * 1000, hz: HZ[ver]?.[(b2 >> 2) & 3] ?? 0 };
}

/** one silent frame matching the first frame header, and how many make `sec`; null = not a padded MP3 */
export function silentFrame(h: Uint8Array, sec: number): { frame: Uint8Array<ArrayBuffer>; count: number } | null {
  const ver = mp3Version(h);
  if (ver === null) return null;
  const [, b1 = 0, b2 = 0, b3 = 0] = h;
  const { br, hz } = rates(ver, b2);
  if (!br || !hz) return null;
  const size = Math.floor(((ver === 3 ? 144 : 72) * br) / hz);
  const frame = new Uint8Array(size);
  frame[0] = 0xff; frame[1] = b1 | 1; frame[2] = b2 & 0xfd; frame[3] = b3;   // no CRC, no padding byte; zero body = silence
  return { frame, count: Math.ceil((sec * hz) / (ver === 3 ? 1152 : 576)) };
}

export async function padTail(blob: Blob, sec = 0.3): Promise<Blob> {
  try {
    const f = silentFrame(new Uint8Array(await blob.slice(0, 4).arrayBuffer()), sec);
    if (!f) return blob;
    return new Blob([blob, ...Array<Uint8Array<ArrayBuffer>>(f.count).fill(f.frame)], { type: blob.type || "audio/mpeg" });
  } catch {
    return blob;
  }
}
