import type { Database, SqlValue } from "../../core/db/database.ts";
import { nowIso } from "../../core/time.ts";
import type { TemplateStats } from "./picker.ts";

export interface Device {
  token: string; user_id: string | null; tz: string; remind_min: number; auto_time: number; enabled: number; streak: number;
  last_active_day: string | null; last_sent_day: string | null; sent_today: number; last_sent_at: string | null;
  last_template: string | null; recent: string | null; created_at: string; updated_at: string;
}
export interface NewDevice { token: string; uid: string | null; tz: string; remindMin: number; autoTime: number; streak: number; lastActiveDay: string | null }
type Editable = Pick<Device, "remind_min" | "auto_time" | "enabled" | "streak" | "last_active_day" | "last_sent_day" | "sent_today" | "last_sent_at" | "last_template" | "recent">;

export const notificationsRepository = (db: Database) => ({
  get: (token: string) => db.first<Device>(`SELECT * FROM push_devices WHERE token = ?1`, token),
  enabled: () => db.all<Device>(`SELECT * FROM push_devices WHERE enabled = 1`),
  save: (d: NewDevice) => db.run(
    `INSERT INTO push_devices (token, user_id, tz, remind_min, auto_time, enabled, streak, last_active_day, created_at, updated_at)
     VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7, ?8, ?8)
     ON CONFLICT (token) DO UPDATE SET user_id = COALESCE(excluded.user_id, push_devices.user_id), tz = excluded.tz,
       remind_min = excluded.remind_min, auto_time = excluded.auto_time, enabled = 1,
       streak = excluded.streak, last_active_day = COALESCE(excluded.last_active_day, push_devices.last_active_day), updated_at = excluded.updated_at`,
    d.token, d.uid, d.tz, d.remindMin, d.autoTime, d.streak, d.lastActiveDay, nowIso()),
  update(token: string, fields: Partial<Editable>) {
    const entries = Object.entries(fields) as [string, SqlValue][];
    const sets = entries.map(([column], i) => `${column} = ?${i + 2}`).join(", ");
    return db.run(`UPDATE push_devices SET ${sets}, updated_at = ?${entries.length + 2} WHERE token = ?1`, token, ...entries.map(([, v]) => v), nowIso());
  },
  remove: (token: string) => db.run(`DELETE FROM push_devices WHERE token = ?1`, token),
  stats: () => db.all<TemplateStats>(`SELECT * FROM push_stats`),
  countSent: (template: string) => db.run(`INSERT INTO push_stats (template, sent, wins) VALUES (?1, 1, 0)
    ON CONFLICT (template) DO UPDATE SET sent = push_stats.sent + 1`, template),
  countWin: (template: string) => db.run(`UPDATE push_stats SET wins = wins + 1 WHERE template = ?1`, template),
});
export type NotificationsRepository = ReturnType<typeof notificationsRepository>;
