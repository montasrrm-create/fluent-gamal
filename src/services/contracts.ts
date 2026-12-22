// The services' contracts, in one file, so every implementation and every caller agree on the same shapes.
// Each service is built by a create*() factory that RECEIVES what it depends on (no globals inside a service):
// tests pass fakes, src/services/app.ts wires the real ones once for the whole app.
// Layer rule: services import only @schema and each other's contracts — never ui/exercises/features/pages.

/** a small key/value store over localStorage; never throws (private mode, quota full) */
export interface Store {
  /** parsed JSON, or null when missing or unreadable */
  read(key: string): unknown;
  /** the raw string as stored (old values that were never JSON, e.g. the device id); null when missing */
  readText(key: string): string | null;
  /** false when the browser refused (quota, private mode) */
  write(key: string, value: unknown): boolean;
  /** store a raw string, kept readable by code that never used JSON for it */
  writeText(key: string, value: string): boolean;
  remove(key: string): void;
}

/** what callers get back from the network: never a thrown error */
export type ApiResult<T> =
  | { ok: true; status: number; data: T }
  | { ok: false; status: number; error: string };   // error: the server's {error} code, or "offline" / "timeout" / "network"

export interface Api {
  get<T = unknown>(path: string, opts?: { timeoutMs?: number; headers?: Record<string, string> }): Promise<ApiResult<T>>;
  send<T = unknown>(method: "POST" | "PUT" | "DELETE", path: string, body?: unknown, opts?: { timeoutMs?: number; keepalive?: boolean }): Promise<ApiResult<T>>;
  /** a file as it is (a recording) */
  upload<T = unknown>(path: string, file: Blob, opts?: { timeoutMs?: number }): Promise<ApiResult<T>>;
  /** raw bytes (audio) */
  blob(path: string, opts?: { timeoutMs?: number }): Promise<ApiResult<Blob>>;
}

export interface SpeakOptions { rate?: number }

export interface Audio {
  /** resolves when the speech ends or is stopped; false = nothing could be played (logged, never thrown) */
  speak(text: string, opts?: SpeakOptions): Promise<boolean>;
  /** download the clips of texts that are about to be tapped */
  warm(texts: string[]): void;
  /** stop anything speaking now */
  stop(): void;
  /** short feedback sound; silent when the learner turned sounds off */
  sfx(name: "right" | "wrong" | "done" | "combo"): void;
  /** false when the device can neither play clips nor speak */
  readonly canSpeak: boolean;
}

export type ListenError = "unsupported" | "denied" | "no-mic" | "network" | "no-speech" | "aborted" | "server" | "download";
export type ListenResult = { ok: true; text: string } | { ok: false; error: ListenError };

export interface Speech {
  readonly supported: boolean;
  /** one utterance in English; never throws. onOpen: the microphone is really open now (permission given), speak */
  listen(opts?: { maxMs?: number; onOpen?: () => void }): Promise<ListenResult>;
  stop(): void;
  /** after the error "download": fetch the engine that runs on this device (once), then listen() works. share: 0…1 */
  prepare(onProgress: (share: number) => void): Promise<boolean>;
}

export interface ErrLog {
  /** a known failure: code like "tts_failed"; msg never contains what the learner typed or said */
  log(code: string, msg?: string, extra?: { stack?: string }): void;
  /** send what is queued now (page hide) */
  flush(): Promise<void>;
}

/** the signed-in learner (never holds a token) */
export interface AuthUser { uid: string; name: string; email: string; photo: string }

export type AuthState =
  | { status: "loading"; remembered: AuthUser | null }   // Firebase hasn't answered yet; `remembered` = last confirmed account on this device
  | { status: "guest" }
  | { status: "signed-in"; user: AuthUser };

export interface Auth {
  state(): AuthState;
  subscribe(listener: (s: AuthState) => void): () => void;
  /** current ID token (fresh), or null for guests and while loading */
  token(): Promise<string | null>;
  /** the Google window; call inside a tap. "cancelled" = the learner closed it (not an error) */
  signInWithGoogle(): Promise<"ok" | "cancelled" | "failed">;
  /** progress stays on this device as a guest */
  signOut(): Promise<void>;
}

export type SyncStatus = "off" | "pulling" | "synced" | "pending" | "error";

export interface Sync {
  status(): SyncStatus;
  /** when the account last accepted a copy (ms), null = not yet on this page */
  lastSaved(): number | null;
  subscribe(listener: (s: SyncStatus) => void): () => void;
  /** send now (sign-out, page hide); keepalive survives the page closing */
  push(opts?: { keepalive?: boolean }): Promise<void>;
}
