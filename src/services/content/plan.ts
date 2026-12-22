// The learner's plan (guest / free / pro). The last confirmed one is kept on the device, so Pro content stays open
// and no lock flashes while the account is still loading; a server hiccup never downgrades anyone.
import type { Api, Auth, Store } from "../contracts";

export type Plan = "guest" | "free" | "pro";
const KEY = "fluent_plan";

export interface PlanService {
  get(): Plan;
  subscribe(listener: (p: Plan) => void): () => void;
  /** ask the server again (after subscribing) */
  refresh(): Promise<void>;
}

const isPlan = (p: unknown): p is Plan => p === "guest" || p === "free" || p === "pro";

export function createPlan({ api, auth, store }: { api: Api; auth: Auth; store: Store }): PlanService {
  const saved = store.read(KEY);
  let plan: Plan = auth.state().status !== "guest" && isPlan(saved) ? saved : "guest";
  const listeners = new Set<(p: Plan) => void>();
  const set = (p: Plan) => {
    if (p === plan) return;
    plan = p;
    store.write(KEY, p);
    listeners.forEach(l => l(p));
  };
  async function refresh(): Promise<void> {
    const st = auth.state();
    if (st.status === "loading") return;              // not known yet: keep the last confirmed plan
    if (st.status === "guest") { set("guest"); return; }
    const r = await api.get<{ plan?: unknown }>("/api/content/me");
    if (r.ok) set(isPlan(r.data.plan) ? r.data.plan : "free");
    else if (plan === "guest") set("free");
  }
  let who = "";
  const onAuth = () => {
    const st = auth.state(), now = st.status === "signed-in" ? st.user.uid : st.status;
    if (now !== who) { who = now; void refresh(); }
  };
  auth.subscribe(onAuth);
  onAuth();
  return { get: () => plan, refresh, subscribe(l) { listeners.add(l); return () => { listeners.delete(l); }; } };
}

export const isLocked = (card: { tier: string }, plan: Plan): boolean => card.tier === "pro" && plan !== "pro";
