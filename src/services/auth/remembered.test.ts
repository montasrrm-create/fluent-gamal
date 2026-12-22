import { createStore, memoryBackend } from "../storage/store";
import { ACCT_KEY, forget, readRemembered, remember, toAuthUser } from "./remembered";

const fb = { uid: "u1", displayName: "Mona", email: "m@x.com", photoURL: "https://p/1.jpg" };

function setup(seed?: unknown) {
  const backend = memoryBackend(seed === undefined ? {} : { [ACCT_KEY]: typeof seed === "string" ? seed : JSON.stringify(seed) });
  return { backend, store: createStore(backend) };
}

test("reads the old pages' snapshot", () => {
  const { store } = setup({ user: { uid: "u1", displayName: "Mona", email: "m@x.com", photoURL: "p" }, plan: "pro" });
  expect(readRemembered(store)).toEqual({ uid: "u1", name: "Mona", email: "m@x.com", photo: "p" });
});

test("nothing, broken JSON or a snapshot without uid = no remembered account", () => {
  expect(readRemembered(setup().store)).toBeNull();
  expect(readRemembered(setup("{oops").store)).toBeNull();
  expect(readRemembered(setup({ user: { uid: "" } }).store)).toBeNull();
  expect(readRemembered(setup({ plan: "pro" }).store)).toBeNull();
  expect(readRemembered(setup({ user: { uid: "u1", displayName: 5 } }).store)).toEqual({ uid: "u1", name: "", email: "", photo: "" });
});

test("writes the same JSON as the first version of the app; missing fields become empty strings", () => {
  const { store, backend } = setup();
  remember(store, { uid: "u2", displayName: null, email: null, photoURL: null });
  expect(backend.dump()[ACCT_KEY]).toBe('{"user":{"uid":"u2","displayName":"","email":"","photoURL":""}}');
});

test("keeps plan and sub for the same uid, drops them for another", () => {
  const { store, backend } = setup({ user: { uid: "u1" }, plan: "pro", sub: { until: 9 } });
  remember(store, fb);
  expect(JSON.parse(backend.dump()[ACCT_KEY]!)).toEqual({ user: { uid: "u1", displayName: "Mona", email: "m@x.com", photoURL: "https://p/1.jpg" }, plan: "pro", sub: { until: 9 } });
  remember(store, { ...fb, uid: "u9" });
  expect(JSON.parse(backend.dump()[ACCT_KEY]!)).toEqual({ user: { uid: "u9", displayName: "Mona", email: "m@x.com", photoURL: "https://p/1.jpg" } });
});

test("forget removes the snapshot", () => {
  const { store, backend } = setup({ user: { uid: "u1" } });
  forget(store);
  expect(backend.dump()).toEqual({});
});

test("toAuthUser maps Firebase's names", () => {
  expect(toAuthUser(fb)).toEqual({ uid: "u1", name: "Mona", email: "m@x.com", photo: "https://p/1.jpg" });
});
