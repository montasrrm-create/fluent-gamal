import { createWarmer } from "./warm";

test("two downloads at a time, each sentence once, none when saving data", async () => {
  let now = 0, most = 0;
  const load = vi.fn(async (_t: string) => { most = Math.max(most, ++now); await Promise.resolve(); now--; });
  const warm = createWarmer(load, () => true);
  warm(["One.", "Two.", "Three."]);
  warm(["Two."]);
  await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(3));
  expect(most).toBe(2);
  const off = vi.fn(async (_t: string) => undefined);
  createWarmer(off, () => false)(["One."]);
  expect(off).not.toHaveBeenCalled();
});
