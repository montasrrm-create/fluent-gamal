// The auth service (`Auth` in contracts.ts): loading(remembered) → guest | signed-in, from Firebase's onIdTokenChanged.
// Ported from js/cloud.js (start, google, signOut) and js/common.js (the "fv-acct" snapshot).
// Firebase starts loading at creation; until it answers, state() shows the remembered account (never a token).
import type { Auth, AuthState, ErrLog, Store } from "../contracts";
import { firebaseConfig } from "./config";
import { type FbUser, type FirebaseAuthLike, loadFirebase } from "./firebase";
import { forget, readRemembered, remember, toAuthUser } from "./remembered";

export interface AuthDeps {
  store: Store;
  log: ErrLog;
  /** location.hostname: picks the authDomain for the real loader */
  hostname: string;
  /** tests pass a fake; default = the real Firebase SDK (a lazy chunk) */
  load?: () => Promise<FirebaseAuthLike>;
}

const CANCELLED = /popup-closed-by-user|cancelled-popup-request/;

/** Firebase's error code, else the message, else the value itself */
export function errCode(e: unknown): string {
  if (e && typeof e === "object") {
    const o = e as { code?: unknown; message?: unknown };
    if (typeof o.code === "string" && o.code) return o.code;
    if (typeof o.message === "string" && o.message) return o.message;
  }
  return String(e);
}

type Sdk = () => Promise<FirebaseAuthLike>;

async function freshToken(sdk: Sdk, log: ErrLog): Promise<string | null> {
  try {
    const t = await (await sdk()).getIdToken();
    if (!t) log.log("auth_no_token", "signed in but no id token");
    return t || null;
  } catch (e) {
    log.log("auth_token_refresh_failed", errCode(e));
    return null;
  }
}

async function googlePopup(sdk: Sdk, log: ErrLog): Promise<"ok" | "cancelled" | "failed"> {
  try {
    await (await sdk()).signInWithGoogle();
    return "ok";
  } catch (e) {
    const code = errCode(e);
    if (CANCELLED.test(code)) return "cancelled";
    log.log("auth_signin_failed", code);
    return "failed";
  }
}

export function createAuth(deps: AuthDeps): Auth {
  const { store, log } = deps;
  const load = deps.load ?? (() => loadFirebase(firebaseConfig(deps.hostname)));
  let state: AuthState = { status: "loading", remembered: readRemembered(store) };
  const listeners = new Set<(s: AuthState) => void>();
  let ready: Promise<FirebaseAuthLike> | null = null;

  const set = (s: AuthState) => {
    state = s;
    for (const l of [...listeners]) l(s);
  };

  const onUser = (fb: FirebaseAuthLike, u: FbUser | null) => {
    if (!u) {
      forget(store);
      set({ status: "guest" });
      return;
    }
    remember(store, u);
    set({ status: "signed-in", user: toAuthUser(u) });
    void fb.getIdToken().then(t => { if (!t) log.log("auth_no_token", "signed in but no id token"); }, () => undefined);
  };

  /** the SDK, loaded once; a failed load is logged and retried on the next call (sign-in tap) */
  const sdk: Sdk = () => {
    ready ??= load().then(
      fb => { fb.onIdTokenChanged(u => onUser(fb, u)); return fb; },
      (e: unknown) => { ready = null; log.log("auth_load_failed", errCode(e)); throw e; },
    );
    return ready;
  };
  sdk().catch(() => undefined);   // start now; state stays "loading" (remembered account shown) if it fails

  return {
    state: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    token: () => (state.status === "signed-in" ? freshToken(sdk, log) : Promise.resolve(null)),
    signInWithGoogle: () => googlePopup(sdk, log),
    async signOut() {
      try {
        await (await sdk()).signOut();   // onIdTokenChanged(null) → guest + snapshot removed
      } catch (e) {
        log.log("auth_signout_failed", errCode(e));
      }
    },
  };
}
