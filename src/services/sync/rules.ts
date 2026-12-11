// Pure rules of the progress ⇄ account sync (port of js/cloud.js pull/push): what to do on a tick,
// whether a push may go out, how the account copy is merged in, and what the UI shows.
import type { AuthState, SyncStatus } from "../contracts";
import { mergeState, type Mergeable } from "../progress/merge";
import { parseState, type State } from "../progress/state";

/** what the service knows at one moment */
export interface SyncFacts {
  /** uid of the signed-in learner, null for guests and while auth is loading */
  uid: string | null;
  /** uid whose account copy was merged in on this page; nothing is written to an account before that */
  pulledFor: string | null;
  /** a GET is in flight */
  pulling: boolean;
  /** local changes not sent yet (progress.dirty, or a failed push owed again) */
  pending: boolean;
  /** a PUT is in flight (not confirmed yet) */
  sending: boolean;
  /** the last pull or push failed */
  error: boolean;
}

export const signedInUid = (s: AuthState): string | null => (s.status === "signed-in" ? s.user.uid : null);

/** the account copy is ours to merge: signed in and not merged on this page yet (and no GET already running) */
export const needsPull = (f: SyncFacts): boolean => f.uid !== null && f.pulledFor !== f.uid && !f.pulling;

/** a PUT may go out only after a successful pull for this very account (never a blind overwrite) */
export const mayPush = (f: SyncFacts): boolean => f.uid !== null && f.pulledFor === f.uid && f.pending;

/** every 30 s: retry a missing pull first; otherwise send what is pending */
export function tickAction(f: SyncFacts): "pull" | "push" | "none" {
  if (f.uid !== null && f.pulledFor !== f.uid) return f.pulling ? "none" : "pull";
  return mayPush(f) ? "push" : "none";
}

export function syncStatus(f: SyncFacts): SyncStatus {
  if (f.uid === null) return "off";
  if (f.pulling) return "pulling";
  if (f.error) return "error";
  if (f.pulledFor !== f.uid) return "pulling";   // signed in, first GET about to start
  return f.pending || f.sending ? "pending" : "synced";
}

const isObject = (v: unknown): v is Mergeable => typeof v === "object" && v !== null && !Array.isArray(v);

/** the body of GET /api/progress ({data: saved progress | null}) → the account copy, or null when there is none */
export function accountCopy(body: unknown): Mergeable | null {
  const data = isObject(body) ? body.data : null;
  return isObject(data) ? data : null;
}

/** local progress + account copy → one State that loses nothing (same mergeState the server runs on every PUT) */
export function mergeAccount(local: State, body: unknown): State {
  const merged = mergeState<Mergeable>(JSON.parse(JSON.stringify(local)) as Mergeable, accountCopy(body));
  return parseState(merged);
}
