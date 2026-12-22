import type { Database } from "../../core/db/database.ts";
import { nowIso } from "../../core/time.ts";
import type { SignedInUser } from "./user.ts";

export const identityRepository = (db: Database) => ({
  saveUser: (u: SignedInUser) => db.run(
    `INSERT INTO users (id, email, name, created_at, last_seen) VALUES (?1, ?2, ?3, ?4, ?4)
     ON CONFLICT (id) DO UPDATE SET email = excluded.email, name = excluded.name, last_seen = excluded.last_seen`,
    u.uid, u.email, u.name, nowIso()),
  /** admin keys are stored only as hex SHA-256 */
  adminKey: (hash: string) => db.first<{ key_hash: string; label: string }>(`SELECT key_hash, label FROM admin_keys WHERE key_hash = ?1`, hash),
  touchAdminKey: (hash: string) => db.run(`UPDATE admin_keys SET last_used_at = ?2 WHERE key_hash = ?1`, hash, nowIso()),
});
export type IdentityRepository = ReturnType<typeof identityRepository>;
