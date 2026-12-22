import type { Api, Auth, AuthState } from "../contracts";
import { createStore, memoryBackend } from "../storage/store";
import { createPlan, isLocked } from "./plan";
import { previewHeaders } from "./preview";

const user = { uid: "u1", name: "", email: "", photo: "" };
function setup(first: AuthState, answer: () => unknown, saved?: string) {
  let state = first, tell: (s: AuthState) => void = () => undefined;
  const auth = { state: () => state, subscribe: (l: typeof tell) => { tell = l; return () => undefined; } } as unknown as Auth;
  const store = createStore(memoryBackend(saved ? { fluent_plan: JSON.stringify(saved) } : {}));
  const api = { get: () => Promise.resolve(answer()) } as unknown as Api;
  const plan = createPlan({ api, auth, store });
  return { plan, store, become: async (s: AuthState) => { state = s; tell(s); await Promise.resolve(); await Promise.resolve(); } };
}
const pro = () => ({ ok: true, status: 200, data: { plan: "pro" } });
const down = () => ({ ok: false, status: 503, error: "x" });

test("loading keeps the last confirmed plan, then the server decides and it is saved", async () => {
  const s = setup({ status: "loading", remembered: user }, pro, "free");
  expect(s.plan.get()).toBe("free");
  const seen: string[] = [];
  s.plan.subscribe(p => seen.push(p));
  await s.become({ status: "signed-in", user });
  expect(seen).toEqual(["pro"]);
  expect(s.store.read("fluent_plan")).toBe("pro");
  await s.become({ status: "guest" });
  expect(s.plan.get()).toBe("guest");
});

test("a server hiccup never downgrades", async () => {
  const s = setup({ status: "loading", remembered: user }, down, "pro");
  await s.become({ status: "signed-in", user });
  expect(s.plan.get()).toBe("pro");
  expect(isLocked({ tier: "pro" }, "free")).toBe(true);
  expect(isLocked({ tier: "pro" }, "pro")).toBe(false);
});

test("preview: the key is kept and leaves the address; sent only with preview=1", () => {
  const store = createStore(memoryBackend({}));
  let at = "https://x.dev/lesson.html?id=a&key=SECRET#t";
  const page = { href: () => at, replace: (u: string) => { at = new URL(u, at).href; } };
  expect(previewHeaders(store, page)).toBeUndefined();
  expect(at).toBe("https://x.dev/lesson.html?id=a#t");
  at = "https://x.dev/lesson.html?id=a&preview=1";
  expect(previewHeaders(store, page)).toEqual({ "x-admin-key": "SECRET" });
});
