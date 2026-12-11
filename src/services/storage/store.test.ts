import { createStore, memoryBackend } from "./store";

test("round trip, missing key, broken JSON", () => {
  const b = memoryBackend({ bad: "{oops" });
  const s = createStore(b);
  expect(s.write("a", { x: 1 })).toBe(true);
  expect(s.read("a")).toEqual({ x: 1 });
  expect(s.read("missing")).toBeNull();
  expect(s.read("bad")).toBeNull();
  s.remove("a");
  expect(s.read("a")).toBeNull();
});

test("a refusing browser never throws", () => {
  const s = createStore({ getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("quota"); }, removeItem: () => { throw new Error("x"); } });
  expect(s.read("a")).toBeNull();
  expect(s.write("a", 1)).toBe(false);
  expect(() => s.remove("a")).not.toThrow();
  expect(createStore(null).write("a", 1)).toBe(false);
});
