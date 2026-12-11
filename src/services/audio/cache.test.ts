import { createClipCache } from "./cache";

test("past the limit the oldest clip goes and its URL is revoked", async () => {
  const revoked: string[] = [];
  const c = createClipCache(2, u => revoked.push(u));
  c.set("a", Promise.resolve("blob:a"));
  c.set("b", Promise.resolve(null));
  c.set("c", Promise.resolve("blob:c"));
  await Promise.resolve(); await Promise.resolve();
  expect(c.size).toBe(2);
  expect(c.get("a")).toBeUndefined();
  expect(await c.get("c")).toBe("blob:c");
  expect(revoked).toEqual(["blob:a"]);
  c.delete("c");
  expect(c.get("c")).toBeUndefined();
});
