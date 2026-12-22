import { deviceFrom } from "./device";

test("speak passes through; listen silences the sound first and keeps the reason of a failure", async () => {
  const audio = { speak: vi.fn(() => Promise.resolve(true)), stop: vi.fn(), warm: vi.fn(), sfx: vi.fn(), canSpeak: true };
  const results = [{ ok: true as const, text: " hi " }, { ok: true as const, text: "  " }, { ok: false as const, error: "denied" as const }];
  const speech = { supported: true, stop: vi.fn(), listen: vi.fn(() => Promise.resolve(results.shift() ?? { ok: false as const, error: "aborted" as const })) };
  const d = deviceFrom(audio, speech);
  await d.speak("go", { rate: 0.7 });
  expect(audio.speak).toHaveBeenCalledWith("go", { rate: 0.7 });
  expect(await d.listen()).toEqual({ text: "hi" });
  expect(audio.stop).toHaveBeenCalledTimes(1);
  expect(await d.listen()).toEqual({ problem: "no-speech" });
  expect(await d.listen()).toEqual({ problem: "denied" });
  expect(d.canListen).toBe(true);
});
