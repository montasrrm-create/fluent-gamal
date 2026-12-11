import { cleanCode, cleanMsg, cleanStack, isNoise, pageOf, toWire } from "./event";

test("code, msg and stack are cleaned and cut like the old client", () => {
  expect(cleanCode("tts failed/x")).toBe("tts_failed_x");
  expect(cleanCode("")).toBe("error");
  expect(cleanCode("a".repeat(80))).toHaveLength(60);
  expect(cleanMsg(undefined)).toBe("");
  expect(cleanMsg(42)).toBe("42");
  expect(cleanMsg("m".repeat(400))).toHaveLength(300);
  expect(cleanStack(undefined)).toBe("");
  expect(cleanStack("s".repeat(2000))).toHaveLength(1500);
});

test("noise from extensions and empty cross-origin errors is dropped", () => {
  expect(isNoise("Script error.", "")).toBe(true);
  expect(isNoise("ResizeObserver loop limit exceeded", "")).toBe(true);
  expect(isNoise("boom", "at chrome-extension://abc/x.js")).toBe(true);
  expect(isNoise("Script error. in app", "")).toBe(false);
  expect(isNoise("tts down", "")).toBe(false);
});

test("page keeps path and query but never the admin key", () => {
  expect(pageOf("https://site.test/lesson?id=3&key=SECRET")).toBe("/lesson?id=3");
  expect(pageOf("https://site.test/?key=SECRET")).toBe("/");
  expect(pageOf("not a url?key=x")).toBe("not a url");
});

test("the wire event drops the fold key only", () => {
  const e = { k: "v|c|m", code: "c", msg: "m", stack: "", page: "/", at: "t", n: 2, dev: "d", ver: "1" };
  expect(toWire(e)).toEqual({ code: "c", msg: "m", stack: "", page: "/", at: "t", n: 2, dev: "d", ver: "1" });
});
