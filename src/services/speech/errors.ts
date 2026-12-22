// Browser SpeechRecognition error codes -> the ListenError the UI explains to the learner.
import type { ListenError } from "../contracts";

const MAP: Record<string, ListenError> = {
  "not-allowed": "denied",
  "audio-capture": "no-mic",
  "network": "network",
  "no-speech": "no-speech",
  "aborted": "aborted",
  "service-not-allowed": "unsupported",          // the engine itself is unavailable (e.g. Android without Google's engine)
  "language-not-supported": "unsupported",
};

export function toListenError(code: string): ListenError {
  return MAP[code] ?? "unsupported";
}

/** the engine itself does not work here (some browsers have one that only ever answers "network"): a recording takes over */
export function engineFailed(e: ListenError): boolean {
  return e === "unsupported" || e === "network";
}
