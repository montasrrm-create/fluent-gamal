import { padTail, silentFrame } from "./pad";
import { mp3 } from "./fakes";

test("an MPEG-1 128 kbps 44.1 kHz header gives 417-byte frames, 12 of them for 0.3 s", () => {
  const f = silentFrame(new Uint8Array([0xff, 0xfb, 0x90, 0x00]), 0.3)!;
  expect(f.frame.length).toBe(417);
  expect(f.count).toBe(12);
  expect([...f.frame.slice(0, 4)]).toEqual([0xff, 0xfb, 0x90, 0x00]);
});

test("not an MP3: left as it is", async () => {
  expect(silentFrame(new Uint8Array([1, 2, 3, 4]), 0.3)).toBeNull();
  const wav = new Blob(["RIFF...."], { type: "audio/wav" });
  expect(await padTail(wav)).toBe(wav);
});

test("an MP3 gets silent frames appended, same type", async () => {
  const b = mp3(), out = await padTail(b);
  expect(out.size).toBe(b.size + 12 * 417);
  expect(out.type).toBe("audio/mpeg");
});
