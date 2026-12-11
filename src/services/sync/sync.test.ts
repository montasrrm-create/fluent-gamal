import { addXP } from "../progress/rules";
import type { SyncStatus } from "../contracts";
import { flush, setup, user } from "./fakes";

const signedIn = (uid: string) => ({ status: "signed-in" as const, user: user(uid) });
const gain = (t: ReturnType<typeof setup>, xp = 5) => t.progress.update(s => addXP(s, xp, t.progress.today()));

test("guest: off, nothing ever goes to the network", async () => {
  const t = setup();
  gain(t);
  t.tick(); t.hide(); await t.sync.push(); await flush();
  expect(t.sync.status()).toBe("off");
  expect(t.net.calls).toEqual([]);
});

test("sign-in: GET → merge into local → PUT the merged copy", async () => {
  const t = setup({ saved: { xp: 10, done: { a: { date: "2026-12-01" } } } });
  t.net.answers.GET!.push({ ok: true, status: 200, data: { data: { xp: 40, done: { b: { date: "2026-12-02" } } } } });
  t.a.signIn("u1");
  expect(t.sync.status()).toBe("pulling");
  await flush();
  expect(t.net.calls.map(c => c.method)).toEqual(["GET", "PUT"]);
  expect(t.progress.get().xp).toBe(40);
  expect(Object.keys(t.progress.get().done).sort()).toEqual(["a", "b"]);
  expect(t.net.puts()[0]!.body).toEqual({ data: t.progress.get() });
  expect(t.progress.dirty).toBe(false);
  expect(t.sync.status()).toBe("synced");
});

test("already signed in when created: pulls at once; a new account (no copy) still gets the local progress", async () => {
  const t = setup({ auth: signedIn("u1"), saved: { xp: 12 } });
  await flush();
  expect(t.net.calls.map(c => c.method)).toEqual(["GET", "PUT"]);
  expect(t.net.puts()[0]!.body).toMatchObject({ data: { xp: 12 } });
});

test("a failed pull NEVER leads to a PUT; it is retried on the next tick", async () => {
  const t = setup();
  t.net.answers.GET!.push({ ok: false, status: 500, error: "http_500" });
  t.a.signIn("u1");
  await flush();
  expect(t.net.puts()).toEqual([]);
  expect(t.log.codes).toEqual(["sync_pull_failed"]);
  expect(t.log.msgs).toEqual(["http_500"]);
  expect(t.sync.status()).toBe("error");

  gain(t);
  await t.sync.push(); t.hide(); await flush();
  expect(t.net.puts()).toEqual([]);   // dirty, but not pulled: nothing written

  t.tick(); await flush();
  expect(t.net.calls.map(c => c.method)).toEqual(["GET", "GET", "PUT"]);
  expect(t.sync.status()).toBe("synced");
});

test("offline pull is logged as offline", async () => {
  const t = setup();
  t.net.answers.GET!.push({ ok: false, status: 0, error: "offline" });
  t.a.signIn("u1");
  await flush();
  expect(t.log.msgs).toEqual(["offline"]);
});

test("tick pushes only when dirty", async () => {
  const t = setup({ auth: signedIn("u1") });
  await flush();
  t.tick(); await flush();
  expect(t.net.puts().length).toBe(1);
  gain(t);
  expect(t.sync.status()).toBe("pending");
  t.tick(); await flush();
  expect(t.net.puts().length).toBe(2);
  expect(t.net.puts()[1]!.body).toEqual({ data: t.progress.get() });
  expect(t.sync.status()).toBe("synced");
});

test("a failed push is owed again (even with progress.dirty false) and logged", async () => {
  const t = setup({ auth: signedIn("u1") });
  await flush();
  gain(t);
  t.net.answers.PUT!.push({ ok: false, status: 503, error: "http_503" });
  t.tick(); await flush();
  expect(t.log.codes).toEqual(["sync_push_failed"]);
  expect(t.sync.status()).toBe("error");
  t.tick(); await flush();
  expect(t.net.puts().length).toBe(3);
  expect(t.sync.status()).toBe("synced");
  t.tick(); await flush();
  expect(t.net.puts().length).toBe(3);
});

test("page hide: keepalive push; its failure is owed but not logged", async () => {
  const t = setup({ auth: signedIn("u1") });
  await flush();
  gain(t);
  t.net.answers.PUT!.push({ ok: false, status: 0, error: "network" });
  t.hide(); await flush();
  expect(t.net.puts()[1]!.keepalive).toBe(true);
  expect(t.log.codes).toEqual([]);
  t.tick(); await flush();
  expect(t.net.puts().length).toBe(3);
});

test("changes made while a PUT is in flight stay pending", async () => {
  const t = setup({ auth: signedIn("u1") });
  await flush();
  gain(t);
  t.net.hold();
  const p = t.sync.push();
  expect(t.sync.status()).toBe("pending");
  gain(t);
  t.net.release(); await p;
  expect(t.progress.dirty).toBe(true);
  expect(t.sync.status()).toBe("pending");
});

test("sign-out: push first, then the account is forgotten; signing in again pulls again", async () => {
  const t = setup({ auth: signedIn("u1") });
  await flush();
  gain(t);
  await t.sync.push();
  expect(t.net.puts().length).toBe(2);
  t.a.signOut();
  expect(t.sync.status()).toBe("off");
  gain(t); t.tick(); await flush();
  expect(t.net.calls.length).toBe(3);
  t.a.signIn("u1"); await flush();
  expect(t.net.calls.map(c => c.method)).toEqual(["GET", "PUT", "PUT", "GET", "PUT"]);
});

test("account switched while the GET was in flight: that copy is dropped, nothing written", async () => {
  const t = setup();
  t.net.hold();
  t.net.answers.GET!.push({ ok: true, status: 200, data: { data: { xp: 999 } } });
  t.a.signIn("u1");
  t.a.signOut();
  t.net.release(); await flush();
  expect(t.progress.get().xp).toBe(0);
  expect(t.net.puts()).toEqual([]);
  expect(t.sync.status()).toBe("off");
});

test("subscribe tells each status change once; stop ends everything", async () => {
  const t = setup();
  const seen: SyncStatus[] = [];
  const off = t.sync.subscribe(s => seen.push(s));
  t.a.signIn("u1"); await flush();
  gain(t);
  t.a.signIn("u1");   // same uid again (token refresh): no second pull
  await flush();
  expect(t.net.gets().length).toBe(1);
  off();
  t.tick(); await flush();
  expect(seen).toEqual(["pulling", "synced", "pending"]);
  t.sync.stop();
  gain(t); t.tick(); t.hide(); await flush();
  expect(t.net.puts().length).toBe(2);
});
