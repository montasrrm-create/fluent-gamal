import type { ApiResult } from "../contracts";
import { createLoader, DOWN_MS } from "./loader";
import { fakeApi, fakeLog, fakeUrls, mp3 } from "./fakes";

const ok = (): ApiResult<Blob> => ({ ok: true, status: 200, data: mp3() });
const err = (status: number, error: string): ApiResult<Blob> => ({ ok: false, status, error });

function setup(answer: (p: string) => ApiResult<Blob>) {
  let now = 1_000_000;
  const api = fakeApi(answer), log = fakeLog(), urls = fakeUrls();
  const l = createLoader({ api, log, urls, now: () => now });
  return { l, api, log, urls, tick: (ms: number) => { now += ms; } };
}

test("a clip is fetched once from /api/tts, padded, and served from memory after", async () => {
  const { l, api } = setup(ok);
  expect(await l.load("Hi there!")).toBe("blob:1");
  expect(await l.load("Hi there!")).toBe("blob:1");
  expect(api.paths).toEqual(["/api/tts?text=Hi%20there!"]);
});

test("ai_quota: device voice now, logged once a day, the next sentence still asks the server", async () => {
  const { l, api, log } = setup(() => err(429, "ai_quota"));
  expect(await l.load("One.")).toBeNull();
  expect(await l.load("Two.")).toBeNull();
  expect(await l.load("One.")).toBeNull();
  expect(api.paths.length).toBe(3);
  expect(log.codes).toEqual(["tts_quota"]);
});

test("a failing server is skipped for a minute, then asked again", async () => {
  const { l, api, log, tick } = setup(() => err(500, "http_500"));
  expect(await l.load("One.")).toBeNull();
  expect(await l.load("Two.")).toBeNull();
  expect(api.paths.length).toBe(1);
  expect(log.codes).toEqual(["tts_failed"]);
  tick(DOWN_MS);
  await l.load("Two.");
  expect(api.paths.length).toBe(2);
});

test("offline: nothing logged, nothing remembered; 400 stays refused", async () => {
  let answer = err(0, "offline");
  const { l, api, log } = setup(() => answer);
  expect(await l.load("One.")).toBeNull();
  answer = err(400, "bad_text");
  expect(await l.load("Two.")).toBeNull();
  expect(await l.load("Two.")).toBeNull();
  expect(log.codes).toEqual([]);
  expect(api.paths.length).toBe(2);
  answer = ok();
  expect(await l.load("One.")).toBe("blob:1");
});

test("an answer that is not audio counts as a failure; empty text is never fetched", async () => {
  const { l, log, api } = setup(() => ({ ok: true, status: 200, data: new Blob(["{}"], { type: "application/json" }) }));
  expect(await l.load("One.")).toBeNull();
  expect(log.codes).toEqual(["tts_failed"]);
  expect(await l.load("")).toBeNull();
  expect(api.paths.length).toBe(1);
});
