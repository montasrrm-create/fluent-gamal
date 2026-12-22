import { signOut } from "./session";

test("pushes before signing out", async () => {
  const order: string[] = [];
  const sync = { status: () => "synced" as const, lastSaved: () => null, subscribe: () => () => undefined, push: () => { order.push("push"); return Promise.resolve(); } };
  const auth = { state: () => ({ status: "guest" as const }), subscribe: () => () => undefined, token: () => Promise.resolve(null),
    signInWithGoogle: () => Promise.resolve("ok" as const), signOut: () => { order.push("signOut"); return Promise.resolve(); } };
  await signOut(auth, sync);
  expect(order).toEqual(["push", "signOut"]);
});
