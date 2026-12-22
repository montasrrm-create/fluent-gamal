// The learner's progress ⇄ their account. It protects progress, so it is strict:
// on sign-in the account copy is MERGED into the local one (GET → mergeState → PUT); a failed GET never leads to a PUT
// (no blind overwrite of the account) and is retried on the next tick; a failed PUT is owed again until it goes through.
// This file wires the triggers (auth changes, the 30 s tick, page hide); the moves themselves are in transfer.ts.
import type { Api, Auth, AuthState, ErrLog, Sync, SyncStatus } from "../contracts";
import type { Progress } from "../progress/progress";
import { needsPull, signedInUid, syncStatus, tickAction } from "./rules";
import { facts, pull, push, type Ctx } from "./transfer";

export { PROGRESS_PATH } from "./transfer";
export const TICK_MS = 30000;

/** a repeating timer; → stop */
export interface SyncTimers { every(fn: () => void, ms: number): () => void }

export interface SyncDeps {
  auth: Auth;
  api: Api;
  progress: Progress;
  log: ErrLog;
  timers: SyncTimers;
  /** call fn when the page is hidden or closed (pagehide, visibilitychange → hidden); → stop listening */
  onPageHide: (fn: () => void) => () => void;
}

export function createSync(d: SyncDeps): Sync & { stop(): void } {
  const listeners = new Set<(s: SyncStatus) => void>();
  let last: SyncStatus | null = null;
  const c: Ctx = {
    auth: d.auth, api: d.api, progress: d.progress, log: d.log, now: Date.now,
    st: { pulledFor: null, pulling: false, sending: 0, owed: false, error: false, savedAt: null },
    emit() {
      const s = syncStatus(facts(c));
      if (s === last) return;
      last = s;
      listeners.forEach(l => l(s));
    },
  };
  const run = (p: Promise<void>) => { p.catch((e: unknown) => d.log.log("sync_failed", e instanceof Error ? e.message : String(e))); };

  const onAuth = (s: AuthState) => {
    if (signedInUid(s) === null) Object.assign(c.st, { pulledFor: null, error: false, savedAt: null });   // signed out: forget the account
    else if (needsPull(facts(c))) run(pull(c));
    c.emit();
  };

  const tick = () => {
    const action = tickAction(facts(c));
    if (action === "pull") run(pull(c));
    else if (action === "push") run(push(c));
  };

  const stops = [
    d.auth.subscribe(onAuth),
    d.progress.subscribe(() => c.emit()),
    d.timers.every(tick, TICK_MS),
    d.onPageHide(() => run(push(c, { keepalive: true }))),
  ];
  onAuth(d.auth.state());

  return {
    status: () => syncStatus(facts(c)),
    lastSaved: () => c.st.savedAt,
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    push: opts => push(c, opts),
    stop() { stops.forEach(s => s()); listeners.clear(); },
  };
}
