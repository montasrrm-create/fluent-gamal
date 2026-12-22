import { deviceFrom } from "./device";

test("speak passes through; listen maps failures and empty text to null", async () => {
  const audio = { speak: vi.fn(() => Promise.resolve()), stop: vi.fn(), warm: vi.fn(), sfx: vi.fn(), canSpeak: true };
  const results = [{ ok: true as const, text: " hi " }, { ok: true as const, text: "  " }, { ok: false as const, error: "denied" as const }];
  const speech = { supported: true, stop: vi.fn(), listen: vi.fn(() => Promise.resolve(results.shift() ?? { ok: false as const, error: "aborted" as const })) };
  const d = deviceFrom(audio, speech);
  await d.speak("go", { rate: 0.7 });
  expect(audio.speak).toHaveBeenCalledWith("go", { rate: 0.7 });
  expect(await d.listen()).toEqual({ text: "hi" });
  expect(await d.listen()).toBeNull();
  expect(await d.listen()).toBeNull();
  expect(d.canListen).toBe(true);
});
