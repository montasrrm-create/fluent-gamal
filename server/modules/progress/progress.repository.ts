import type { Database } from "../../core/db/database.ts";
import { nowIso } from "../../core/time.ts";

export interface ProgressRow { data: string; updated_at: string }
export const progressRepository = (db: Database) => ({
  get: (uid: string) => db.first<ProgressRow>(`SELECT data, updated_at FROM progress WHERE user_id = ?1`, uid),
  save: (uid: string, json: string) => db.run(
    `INSERT INTO progress (user_id, data, updated_at) VALUES (?1, ?2, ?3)
     ON CONFLICT (user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`, uid, json, nowIso()),
});
export type ProgressRepository = ReturnType<typeof progressRepository>;
