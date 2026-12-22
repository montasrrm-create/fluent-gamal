import type { Database } from "../../core/db/database.ts";
import { nowIso } from "../../core/time.ts";
import type { Period } from "./period.ts";

const ACTIVE = `revoked_at IS NULL AND ends_at > ?1`;
const RUNNING = `revoked_at IS NULL AND starts_at <= ?1 AND ends_at > ?1`;

export const subscriptionsRepository = (db: Database) => ({
  /** attach periods granted to this verified email before the user signed up */
  link: (uid: string, email: string) => db.run(`UPDATE subscriptions SET user_id = ?1 WHERE email = ?2 AND user_id IS NULL`, uid, email),
  active: (uid: string | null, email: string | null) => db.all<Period>(
    `SELECT * FROM subscriptions WHERE ${ACTIVE} AND (user_id = ?2 OR email = ?3) ORDER BY ends_at`, nowIso(), uid, email),
  history: (uid: string, email: string | null) => db.all<Period>(
    `SELECT * FROM subscriptions WHERE user_id = ?1 OR email = ?2 ORDER BY created_at DESC`, uid, email),
  lastActiveEnd: async (email: string, now: string) =>
    (await db.first<{ e: string | null }>(`SELECT MAX(ends_at) AS e FROM subscriptions WHERE ${ACTIVE} AND email = ?2`, now, email))?.e ?? null,
  userIdByEmail: async (email: string) =>
    (await db.first<{ id: string }>(`SELECT id FROM users WHERE LOWER(email) = ?1`, email))?.id ?? null,
  /** the period, plus users.plan (a mirror for reports, never the source of truth) */
  async insert(p: Period): Promise<void> {
    await db.run(`INSERT INTO subscriptions (id, email, user_id, plan, months, starts_at, ends_at, note, created_at)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`, p.id, p.email, p.user_id, p.plan, p.months, p.starts_at, p.ends_at, p.note, p.created_at);
    if (p.user_id) await db.run(`UPDATE users SET plan = 'pro' WHERE id = ?1`, p.user_id);
  },
  /** revoke every active and future period of this email */
  async revoke(email: string, note: string | null): Promise<number> {
    const n = await db.run(`UPDATE subscriptions SET revoked_at = ?1,
        note = CASE WHEN CAST(?3 AS TEXT) IS NULL THEN note ELSE COALESCE(note || ' | ', '') || ?3 END
      WHERE ${ACTIVE} AND email = ?2`, nowIso(), email, note);
    await db.run(`UPDATE users SET plan = 'free' WHERE LOWER(email) = ?1`, email);
    return n;
  },
  list: (email: string | null, active: boolean | null) => db.all<Period>(
    `SELECT * FROM subscriptions WHERE (CAST(?2 AS TEXT) IS NULL OR email = ?2)
       AND (CAST(?3 AS INTEGER) IS NULL OR (?3 = 1 AND ${RUNNING}) OR (?3 = 0 AND NOT (${RUNNING})))
     ORDER BY email, starts_at`, nowIso(), email, active === null ? null : active ? 1 : 0),
});
export type SubscriptionsRepository = ReturnType<typeof subscriptionsRepository>;
