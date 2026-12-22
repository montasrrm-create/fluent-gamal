export interface Period {
  id: string; email: string; user_id: string | null; plan: string; months: number; starts_at: string; ends_at: string;
  note: string | null; created_at: string; revoked_at: string | null;
}
/** 31 Jan + 1 month = 28/29 Feb */
export function addMonths(iso: string, months: number): string {
  const d = new Date(iso), day = d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth() + months);
  if (d.getUTCDate() < day) d.setUTCDate(0);
  return d.toISOString();
}
export type PeriodStatus = "revoked" | "ended" | "upcoming" | "active";
export function statusOf(p: Period, now: string): PeriodStatus {
  if (p.revoked_at) return "revoked";
  if (p.ends_at <= now) return "ended";
  return p.starts_at > now ? "upcoming" : "active";
}
