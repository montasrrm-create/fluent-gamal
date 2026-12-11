import { engineFailed, toListenError } from "./errors";

test("browser error codes map to what the learner is told", () => {
  expect(toListenError("not-allowed")).toBe("denied");
  expect(toListenError("audio-capture")).toBe("no-mic");
  expect(toListenError("network")).toBe("network");
  expect(toListenError("no-speech")).toBe("no-speech");
  expect(toListenError("aborted")).toBe("aborted");
  expect(toListenError("service-not-allowed")).toBe("unsupported");
  expect(toListenError("something-new")).toBe("unsupported");
  expect(engineFailed("unsupported")).toBe(true);
  expect(engineFailed("denied")).toBe(false);
});
