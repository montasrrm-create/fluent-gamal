import type { AuthState } from "../contracts";
import { createStore, memoryBackend } from "../storage/store";
import { createAuth, errCode } from "./auth";
import { fakeFirebase, fakeLog } from "./fakes";
import { ACCT_KEY } from "./remembered";

const mona = { uid: "u1", displayName: "Mona", email: "m@x.com", photoURL: "p" };
const monaUser = { uid: "u1", name: "Mona", email: "m@x.com", photo: "p" };
const tick = () => new Promise(r => setTimeout(r, 0));

function setup(seed: Record<string, string> = {}, load?: () => Promise<ReturnType<typeof fakeFirebase>>) {
  const fb = fakeFirebase();
  const backend = memoryBackend(seed);
  const log = fakeLog();
  const loader = vi.fn(load ?? (() => Promise.resolve(fb)));
  const auth = createAuth({ store: createStore(backend), log, hostname: "localhost", load: loader });
  const seen: AuthState[] = [];
  auth.subscribe(s => seen.push(s));
  return { fb, backend, log, auth, seen, loader };
}

test("loading shows the remembered account, then Firebase's answer is final", async () => {
  const { fb, auth, seen, backend } = setup({ [ACCT_KEY]: JSON.stringify({ user: { uid: "u1", displayName: "Mona", email: "m@x.com", photoURL: "p" }, plan: "pro" }) });
  expect(auth.state()).toEqual({ status: "loading", remembered: monaUser });
  expect(await auth.token()).toBeNull();                              // never a token from the snapshot
  await tick();
  fb.emit(null);
  expect(auth.state()).toEqual({ status: "guest" });
  expect(seen).toEqual([{ status: "guest" }]);
  expect(backend.dump()).toEqual({});                                 // snapshot removed
});

test("a real guest loads with no remembered account", () => {
  expect(setup().auth.state()).toEqual({ status: "loading", remembered: null });
});

test("signed in: state, snapshot (plan kept for the same uid) and a fresh token", async () => {
  const { fb, auth, backend, log } = setup({ [ACCT_KEY]: JSON.stringify({ user: { uid: "u1" }, plan: "pro" }) });
  await tick();
  fb.emit(mona);
  expect(auth.state()).toEqual({ status: "signed-in", user: monaUser });
  expect(JSON.parse(backend.dump()[ACCT_KEY]!)).toEqual({ user: { uid: "u1", displayName: "Mona", email: "m@x.com", photoURL: "p" }, plan: "pro" });
  fb.token = "tok-2";
  expect(await auth.token()).toBe("tok-2");
  expect(log.codes).toEqual([]);
});

test("signed in without a token logs auth_no_token; a token failure logs and returns null", async () => {
  const { fb, auth, log } = setup();
  await tick();
  fb.token = null;
  fb.emit(mona);
  await tick();
  expect(log.codes).toEqual(["auth_no_token"]);
  expect(await auth.token()).toBeNull();
  fb.tokenError = "auth/network-request-failed";
  expect(await auth.token()).toBeNull();
  expect(log.codes).toEqual(["auth_no_token", "auth_no_token", "auth_token_refresh_failed"]);
});

test("signInWithGoogle: ok, cancelled (not an error), failed (logged)", async () => {
  const { fb, auth, log } = setup();
  expect(await auth.signInWithGoogle()).toBe("ok");
  expect(auth.state()).toEqual({ status: "signed-in", user: monaUser });
  for (const code of ["auth/popup-closed-by-user", "auth/cancelled-popup-request"]) {
    fb.signInError = code;
    expect(await auth.signInWithGoogle()).toBe("cancelled");
  }
  expect(log.codes).toEqual([]);
  fb.signInError = "auth/popup-blocked";
  expect(await auth.signInWithGoogle()).toBe("failed");
  expect(log.codes).toEqual(["auth_signin_failed"]);
});

test("signOut → guest and the snapshot is removed", async () => {
  const { fb, auth, backend } = setup();
  await auth.signInWithGoogle();
  expect(backend.dump()[ACCT_KEY]).toBeDefined();
  await auth.signOut();
  expect(fb.calls).toContain("signOut");
  expect(auth.state()).toEqual({ status: "guest" });
  expect(backend.dump()).toEqual({});
  expect(await auth.token()).toBeNull();
});

test("a failed SDK load is logged, keeps the remembered account, and is retried on the sign-in tap", async () => {
  const fb = fakeFirebase();
  let fail = true;
  const { auth, log, loader } = setup({}, () => (fail ? Promise.reject(new Error("offline")) : Promise.resolve(fb)));
  await tick();
  expect(log.codes).toEqual(["auth_load_failed"]);
  expect(auth.state().status).toBe("loading");
  expect(await auth.signInWithGoogle()).toBe("failed");
  fail = false;
  expect(await auth.signInWithGoogle()).toBe("ok");
  expect(loader).toHaveBeenCalledTimes(3);
  expect(auth.state().status).toBe("signed-in");
});

test("the SDK is loaded once; unsubscribe stops updates", async () => {
  const { fb, auth, seen, loader } = setup();
  await auth.signInWithGoogle();
  await auth.token();
  expect(loader).toHaveBeenCalledTimes(1);
  const before = seen.length;
  const extra: AuthState[] = [];
  const off = auth.subscribe(s => extra.push(s));
  off();
  fb.emit(null);
  expect(extra).toEqual([]);
  expect(seen.length).toBe(before + 1);
});

test("errCode prefers Firebase's code, then the message", () => {
  expect(errCode({ code: "auth/x" })).toBe("auth/x");
  expect(errCode(new Error("boom"))).toBe("boom");
  expect(errCode("raw")).toBe("raw");
});
