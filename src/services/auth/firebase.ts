// The ONLY file that imports the Firebase SDK. Both modules are loaded with dynamic import() so the SDK is a lazy
// chunk: the page shows the remembered account at once and Firebase arrives 1-2 s later.
import type { FirebaseConfig } from "./config";

/** the fields of a Firebase user the app reads */
export interface FbUser { uid: string; displayName: string | null; email: string | null; photoURL: string | null }

/** the small slice of Firebase Auth the auth service uses; tests pass a fake */
export interface FirebaseAuthLike {
  /** fires with the current user (or null) once loaded, and on every sign-in/out and token refresh; → unsubscribe */
  onIdTokenChanged(listener: (user: FbUser | null) => void): () => void;
  /** Google's popup with the account chooser; rejects with Firebase's error (its `code`) */
  signInWithGoogle(): Promise<void>;
  signOut(): Promise<void>;
  /** the current user's ID token (refreshed by the SDK when near expiry), null when nobody is signed in */
  getIdToken(): Promise<string | null>;
}

export async function loadFirebase(config: FirebaseConfig): Promise<FirebaseAuthLike> {
  const [{ initializeApp }, A] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
  const auth = A.getAuth(initializeApp(config));
  // always show the account chooser (a learner may have more than one Google account on the phone)
  const provider = () => {
    const p = new A.GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    return p;
  };
  return {
    onIdTokenChanged: listener => A.onIdTokenChanged(auth, user => listener(user)),
    signInWithGoogle: async () => { await A.signInWithPopup(auth, provider()); },
    signOut: () => A.signOut(auth),
    getIdToken: async () => (auth.currentUser ? await auth.currentUser.getIdToken() : null),
  };
}
