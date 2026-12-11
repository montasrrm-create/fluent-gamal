// The "fv-acct" snapshot: the last confirmed account on this device, so the account shows at once while Firebase loads.
// Same key and JSON shape as js/common.js (acctSnap / acctRemember / acctForget), shared with the old pages:
// {user:{uid,displayName,email,photoURL}, plan, sub}. plan/sub are written by other code; kept when the uid is the same.
// It never holds a token.
import type { AuthUser, Store } from "../contracts";
import type { FbUser } from "./firebase";

export const ACCT_KEY = "fv-acct";

interface Snapshot { user: { uid: string; displayName?: unknown; email?: unknown; photoURL?: unknown }; plan?: unknown; sub?: unknown }

const str = (v: unknown) => (typeof v === "string" ? v : "");

function snapshot(store: Store): Snapshot | null {
  const o = store.read(ACCT_KEY) as Partial<Snapshot> | null;
  if (!o || typeof o !== "object" || !o.user || typeof o.user !== "object") return null;
  return typeof o.user.uid === "string" && o.user.uid ? (o as Snapshot) : null;
}

/** the remembered account, or null (a real guest has no snapshot) */
export function readRemembered(store: Store): AuthUser | null {
  const u = snapshot(store)?.user;
  return u ? { uid: u.uid, name: str(u.displayName), email: str(u.email), photo: str(u.photoURL) } : null;
}

/** after Firebase confirmed a user; plan/sub survive only for the same uid */
export function remember(store: Store, u: FbUser): void {
  const old = snapshot(store);
  const same = old?.user.uid === u.uid;
  store.write(ACCT_KEY, {
    user: { uid: u.uid, displayName: u.displayName || "", email: u.email || "", photoURL: u.photoURL || "" },
    plan: same ? old.plan : undefined,
    sub: same ? old.sub : undefined,
  });
}

/** after sign-out (or Firebase saying nobody is signed in) */
export function forget(store: Store): void {
  store.remove(ACCT_KEY);
}

/** the AuthUser for a Firebase user */
export function toAuthUser(u: FbUser): AuthUser {
  return { uid: u.uid, name: u.displayName || "", email: u.email || "", photo: u.photoURL || "" };
}
