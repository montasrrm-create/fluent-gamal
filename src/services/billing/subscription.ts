// The signed-in learner's subscription (/api/me/subscription). The last answer is kept on the device per account and
// shown at once; a server problem keeps it and marks it stale, so nobody is ever shown a wrong "free".
import { z } from "zod";
import type { Api, Auth, Store } from "../contracts";

const KEY = "fluent_sub";
const Entry = z.object({ months: z.number(), starts_at: z.string(), ends_at: z.string(), status: z.string() });
const Subscription = z.object({
  plan: z.enum(["free", "pro"]).catch("free"),
  ends_at: z.string().nullish(),
  email: z.string().nullish(),
  history: z.array(Entry).catch([]),
});
export type Subscription = z.infer<typeof Subscription>;
export interface SubscriptionView { sub: Subscription | null; stale: boolean }

export interface Billing { cached(): Subscription | null; load(): Promise<SubscriptionView> }

export function createBilling({ api, auth, store }: { api: Api; auth: Auth; store: Store }): Billing {
  const uid = () => { const s = auth.state(); return s.status === "signed-in" ? s.user.uid : s.status === "loading" ? s.remembered?.uid : undefined; };
  const cached = () => {
    const v = store.read(KEY) as { uid?: unknown; sub?: unknown } | null, id = uid();
    const p = v && id && v.uid === id ? Subscription.safeParse(v.sub) : null;
    return p?.success ? p.data : null;
  };
  return {
    cached,
    async load() {
      const id = uid(), r = await api.get<unknown>("/api/me/subscription");
      const p = r.ok ? Subscription.safeParse(r.data) : null;
      if (!p?.success) return { sub: cached(), stale: true };
      store.write(KEY, { uid: id, sub: p.data });
      return { sub: p.data, stale: false };
    },
  };
}
