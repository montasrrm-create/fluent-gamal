import { accountCopy, mayPush, mergeAccount, needsPull, signedInUid, syncStatus, tickAction, type SyncFacts } from "./rules";
import { emptyState } from "../progress/state";

const f = (over: Partial<SyncFacts> = {}): SyncFacts => ({ uid: "u1", pulledFor: "u1", pulling: false, pending: false, sending: false, error: false, ...over });

test("signedInUid: only a signed-in learner has one", () => {
  expect(signedInUid({ status: "guest" })).toBeNull();
  expect(signedInUid({ status: "loading", remembered: { uid: "u1", name: "", email: "", photo: "" } })).toBeNull();
  expect(signedInUid({ status: "signed-in", user: { uid: "u1", name: "", email: "", photo: "" } })).toBe("u1");
});

test("needsPull: signed in, not merged for this uid, no GET running", () => {
  expect(needsPull(f({ pulledFor: null }))).toBe(true);
  expect(needsPull(f({ pulledFor: "other" }))).toBe(true);
  expect(needsPull(f())).toBe(false);
  expect(needsPull(f({ pulledFor: null, pulling: true }))).toBe(false);
  expect(needsPull(f({ uid: null, pulledFor: null }))).toBe(false);
});

test("mayPush: never before a successful pull for this very account", () => {
  expect(mayPush(f({ pending: true }))).toBe(true);
  expect(mayPush(f({ pending: false }))).toBe(false);
  expect(mayPush(f({ pending: true, pulledFor: null }))).toBe(false);
  expect(mayPush(f({ pending: true, pulledFor: "other" }))).toBe(false);
  expect(mayPush(f({ pending: true, uid: null }))).toBe(false);
});

test("tickAction: a missing pull first, then a pending push", () => {
  expect(tickAction(f({ pulledFor: null, pending: true }))).toBe("pull");
  expect(tickAction(f({ pulledFor: null, pulling: true }))).toBe("none");
  expect(tickAction(f({ pending: true }))).toBe("push");
  expect(tickAction(f())).toBe("none");
  expect(tickAction(f({ uid: null, pulledFor: null, pending: true }))).toBe("none");
});

test("syncStatus for the UI", () => {
  expect(syncStatus(f({ uid: null, error: true, pending: true }))).toBe("off");
  expect(syncStatus(f({ pulling: true, error: true }))).toBe("pulling");
  expect(syncStatus(f({ pulledFor: null }))).toBe("pulling");
  expect(syncStatus(f({ pulledFor: null, error: true }))).toBe("error");
  expect(syncStatus(f({ error: true, pending: true }))).toBe("error");
  expect(syncStatus(f({ pending: true }))).toBe("pending");
  expect(syncStatus(f({ sending: true }))).toBe("pending");
  expect(syncStatus(f())).toBe("synced");
});

test("accountCopy: {data: object} only", () => {
  expect(accountCopy({ data: { xp: 3 } })).toEqual({ xp: 3 });
  expect(accountCopy({ data: null })).toBeNull();
  expect(accountCopy({ data: [1] })).toBeNull();
  expect(accountCopy(null)).toBeNull();
  expect(accountCopy("x")).toBeNull();
});

test("mergeAccount: loses nothing from either side and does not touch the local object", () => {
  const local = { ...emptyState(), xp: 10, done: { a: { date: "2026-12-01", xp: 5 } } };
  const before = JSON.stringify(local);
  const m = mergeAccount(local, { data: { xp: 30, done: { b: { date: "2026-12-02", xp: 5 } }, extra: 1 } });
  expect(m.xp).toBe(30);
  expect(Object.keys(m.done).sort()).toEqual(["a", "b"]);
  expect(m).toMatchObject({ extra: 1 });
  expect(JSON.stringify(local)).toBe(before);
});

test("mergeAccount: no account copy yet (new account) keeps the local progress", () => {
  const local = { ...emptyState(), xp: 7 };
  expect(mergeAccount(local, { data: null })).toEqual(local);
});
