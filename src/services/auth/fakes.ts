// Test doubles: a scripted FirebaseAuthLike (no network, no SDK) and an ErrLog that records codes.
import type { ErrLog } from "../contracts";
import type { FbUser, FirebaseAuthLike } from "./firebase";

export function fakeLog(): ErrLog & { codes: string[] } {
  const codes: string[] = [];
  return { codes, log: code => { codes.push(code); }, flush: () => Promise.resolve() };
}

export interface FakeFirebase extends FirebaseAuthLike {
  /** what Firebase reports next (sign-in, sign-out, token refresh) */
  emit(user: FbUser | null): void;
  user: FbUser | null;
  token: string | null;
  /** set to make the next calls reject with {code} */
  signInError: string | null;
  tokenError: string | null;
  calls: string[];
}

export function fakeFirebase(): FakeFirebase {
  const listeners = new Set<(u: FbUser | null) => void>();
  const fake: FakeFirebase = {
    user: null, token: "tok-1", signInError: null, tokenError: null, calls: [],
    emit(user) { fake.user = user; for (const l of listeners) l(user); },
    onIdTokenChanged(l) { listeners.add(l); return () => { listeners.delete(l); }; },
    signInWithGoogle() {
      fake.calls.push("signIn");
      if (fake.signInError) return Promise.reject({ code: fake.signInError });
      fake.emit({ uid: "u1", displayName: "Mona", email: "m@x.com", photoURL: "p" });
      return Promise.resolve();
    },
    signOut() { fake.calls.push("signOut"); fake.emit(null); return Promise.resolve(); },
    getIdToken() {
      fake.calls.push("token");
      if (fake.tokenError) return Promise.reject({ code: fake.tokenError });
      return Promise.resolve(fake.user ? fake.token : null);
    },
  };
  return fake;
}
