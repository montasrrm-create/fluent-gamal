import { nowIso } from "../../core/time.ts";
import { verifiedEmail, type SignedInUser } from "../identity/index.ts";
import { addMonths, statusOf, type Period } from "./period.ts";
import type { SubscriptionsRepository } from "./subscriptions.repository.ts";

export interface Plan { plan: "pro" | "free"; ends_at: string | null; email: string | null }

export const subscriptionsService = (repo: SubscriptionsRepository) => {
  /** Pro = a running or stacked period for this uid or this user's verified email */
  async function planOf(user: SignedInUser): Promise<Plan> {
    const email = verifiedEmail(user);
    if (email) await repo.link(user.uid, email);
    const last = (await repo.active(user.uid, email)).at(-1);
    return { plan: last ? "pro" : "free", ends_at: last?.ends_at ?? null, email };
  }
  return {
    planOf,
    /** current plan + full history for the profile page (the owner's notes are not exposed) */
    async overview(user: SignedInUser) {
      const plan = await planOf(user), now = nowIso();
      const history = (await repo.history(user.uid, plan.email)).map(p => ({ id: p.id, plan: p.plan, months: p.months,
        starts_at: p.starts_at, ends_at: p.ends_at, created_at: p.created_at, revoked_at: p.revoked_at, status: statusOf(p, now) }));
      return { ...plan, history };
    },
    /** a new period that starts when the latest active one ends (extending stacks) */
    async grant(email: string, months: number, note?: string): Promise<{ row: Period; proUntil: string }> {
      const now = nowIso(), end = await repo.lastActiveEnd(email, now);
      const starts = end && end > now ? end : now;
      const row: Period = { id: crypto.randomUUID(), email, user_id: await repo.userIdByEmail(email), plan: "pro", months, starts_at: starts,
        ends_at: addMonths(starts, months), note: note || null, created_at: now, revoked_at: null };
      await repo.insert(row);
      const active = await repo.active(row.user_id, email);
      return { row, proUntil: active.at(-1)?.ends_at ?? row.ends_at };
    },
    revoke: (email: string, note: string | null) => repo.revoke(email, note),
    async list(email: string | null, active: boolean | null) {
      const now = nowIso();
      return (await repo.list(email, active)).map(p => ({ ...p, active: statusOf(p, now) === "active" }));
    },
  };
};
export type SubscriptionsService = ReturnType<typeof subscriptionsService>;
