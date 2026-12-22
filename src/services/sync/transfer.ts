// The two network moves of the sync, over the state createSync keeps.
// pull: GET the account copy → mergeState with local → save → PUT. A failed GET never leads to a PUT.
// push: PUT {data: state} only after a successful pull for this account; a failed PUT is owed again.
import type { Api, Auth, ErrLog } from "../contracts";
import type { Progress } from "../progress/progress";
import { mayPush, mergeAccount, needsPull, signedInUid, type SyncFacts } from "./rules";

export const PROGRESS_PATH = "/api/progress";

export interface SyncState {
  /** uid whose account copy was merged in on this page */
  pulledFor: string | null;
  pulling: boolean;
  /** PUTs in flight */
  sending: number;
  /** a PUT failed: send again even though progress.markSynced() already ran */
  owed: boolean;
  error: boolean;
  /** when the account last accepted a copy (ms) */
  savedAt: number | null;
}

export interface Ctx {
  auth: Auth; api: Api; progress: Progress; log: ErrLog;
  st: SyncState;
  now: () => number;
  /** recompute the status and tell listeners if it changed */
  emit: () => void;
}

export const uidNow = (c: Ctx) => signedInUid(c.auth.state());

export const facts = (c: Ctx): SyncFacts => ({
  uid: uidNow(c), pulledFor: c.st.pulledFor, pulling: c.st.pulling,
  pending: c.progress.dirty || c.st.owed, sending: c.st.sending > 0, error: c.st.error,
});

export async function push(c: Ctx, opts: { keepalive?: boolean } = {}): Promise<void> {
  if (!mayPush(facts(c))) return;
  const { st } = c;
  c.progress.markSynced();   // changes made while the PUT is in flight make it dirty again
  st.owed = false;
  st.sending++;
  let ok = false;
  try {
    const r = await c.api.send("PUT", PROGRESS_PATH, { data: c.progress.get() }, { keepalive: opts.keepalive });
    ok = r.ok;
    if (!r.ok && !opts.keepalive) c.log.log("sync_push_failed", r.error);   // keepalive: the page is going away
  } finally {
    st.sending--;
    st.error = !ok;
    if (ok) st.savedAt = c.now();
    if (!ok) st.owed = true;   // not accepted: owed again, retried on the next tick
    c.emit();
  }
}

/** GET the account copy, merge it in, then PUT the merged result */
async function pullOnce(c: Ctx, uid: string): Promise<void> {
  const r = await c.api.get(PROGRESS_PATH);
  if (uidNow(c) !== uid) return;   // signed out / switched account while waiting: this copy is not ours to merge
  if (!r.ok) {
    c.st.error = true;
    c.log.log("sync_pull_failed", r.error);   // "offline" when offline (Api), else the server's code
    return;
  }
  const merged = mergeAccount(c.progress.get(), r.data);   // read local now: includes changes made during the GET
  Object.assign(c.st, { pulledFor: uid, error: false, owed: true });   // owed: the account gets the merged copy
  c.progress.update(() => merged);
  await push(c);
}

export async function pull(c: Ctx): Promise<void> {
  const uid = uidNow(c);
  if (uid === null || !needsPull(facts(c))) return;
  c.st.pulling = true;
  c.emit();
  try {
    await pullOnce(c, uid);
  } finally {
    c.st.pulling = false;
    c.emit();
  }
}
