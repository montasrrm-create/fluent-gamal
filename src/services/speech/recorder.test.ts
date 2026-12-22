import { LOUD, NOTHING_MS, record, SILENCE_MS, TICK_MS, type MediaRecorderLike, type MicWin } from "./recorder";

function fakeMic(level: () => number = () => 1) {
  const track = { stop: vi.fn() }, close = vi.fn();
  const rec: MediaRecorderLike = { mimeType: "audio/webm", ondataavailable: null, onstop: null, start: vi.fn(),
    stop: () => { rec.ondataavailable?.({ data: new Blob(["sound"]) }); rec.onstop?.(); } };
  const win: MicWin = { open: () => Promise.resolve({ getTracks: () => [track] }), recorder: () => rec, meter: () => ({ level, close }) };
  return { win, track, close };
}
const opened = () => vi.advanceTimersByTimeAsync(0);
beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

test("ends by itself after the learner goes quiet, and frees the microphone", async () => {
  let loud = LOUD * 2;
  const { win, track, close } = fakeMic(() => loud), r = record(win, 30000);
  await opened();
  await vi.advanceTimersByTimeAsync(TICK_MS * 5);
  loud = 0;
  await vi.advanceTimersByTimeAsync(SILENCE_MS);
  expect(await r.result).toEqual({ blob: expect.any(Blob) as unknown });
  expect(track.stop).toHaveBeenCalledTimes(1);
  expect(close).toHaveBeenCalledTimes(1);
});

test("nobody spoke → no-speech; stop() keeps the sound; abort() drops it; maxMs ends it", async () => {
  const quiet = record(fakeMic(() => 0).win, 30000);
  await opened();
  await vi.advanceTimersByTimeAsync(NOTHING_MS);
  expect(await quiet.result).toEqual({ error: "no-speech" });
  const stopped = record(fakeMic().win, 30000); await opened(); stopped.stop();
  expect("blob" in await stopped.result).toBe(true);
  const dropped = record(fakeMic().win, 30000); await opened(); dropped.abort();
  expect(await dropped.result).toEqual({ error: "aborted" });
  const long = record(fakeMic().win, 5000); await opened(); await vi.advanceTimersByTimeAsync(5000);
  expect("blob" in await long.result).toBe(true);
});

test.each([["NotAllowedError", "denied"], ["NotFoundError", "no-mic"], ["NotReadableError", "no-mic"]])("%s → %s", async (name, error) => {
  const { win } = fakeMic();
  win.open = () => Promise.reject(Object.assign(new Error("x"), { name }));
  expect(await record(win, 1000).result).toEqual({ error });
});

test("stopped while the permission question is still open: nothing is recorded", async () => {
  const { win, track } = fakeMic(), r = record(win, 1000);
  r.stop();
  expect(await r.result).toEqual({ error: "aborted" });
  expect(track.stop).toHaveBeenCalled();
});
