// When to remind: one reminder a day at the time the learner usually practises, a late "streak saver" only when a streak
// is about to break, nothing on a day they already practised, and after 3 silent weeks a goodbye. Pure.
import type { Device } from "./notifications.repository.ts";

const DAY_START = 8 * 60, DAY_END = 22 * 60 + 30;       // never ring outside 08:00–22:30 local
const SAVER_AT = 21 * 60;
const LATEST_DAILY = SAVER_AT - 30;
const WIN_WINDOW_MS = 2 * 3600 * 1000;

/** the learner's situation: days since the last practice, and whether the streak breaks tonight */
export interface Moment { streak: number; inactive: number; atRisk: boolean }
export interface Due { kind: "daily" | "saver" | "goodbye"; moment: Moment }

const formatter = (timeZone: string) => new Intl.DateTimeFormat("en-CA",
  { timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
export const isTimeZone = (tz: unknown): tz is string => { try { formatter(tz as string); return typeof tz === "string"; } catch { return false; } };

export function localNow(tz: string, at = new Date()): { day: string; min: number } {
  const parts = formatter(isTimeZone(tz) ? tz : "Africa/Cairo").formatToParts(at);
  const get = (type: string) => parts.find(p => p.type === type)?.value ?? "";
  return { day: `${get("year")}-${get("month")}-${get("day")}`, min: Number(get("hour")) * 60 + Number(get("minute")) };
}
const dayDiff = (a: string, b: string) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);

function momentOf(dev: Device, day: string): Moment {
  const inactive = Math.max(0, dayDiff(day, dev.last_active_day || dev.created_at.slice(0, 10) || day));
  return { streak: inactive <= 1 ? dev.streak : 0, inactive, atRisk: dev.streak >= 1 && inactive === 1 };
}

const isDaytime = (min: number) => min >= DAY_START && min <= DAY_END;
const dailyAt = (dev: Device) => Math.max(DAY_START, Math.min(dev.remind_min, LATEST_DAILY));
/** away for a week: a reminder every 3 days only */
const tooSoon = (dev: Device, day: string, { inactive }: Moment) => inactive >= 7 && !!dev.last_sent_day && dayDiff(day, dev.last_sent_day) < 3;
const saverDue = (dev: Device, moment: Moment, min: number) => moment.atRisk && min >= SAVER_AT && !(dev.last_template ?? "").startsWith("saver");

/** what (if anything) to send to one device right now */
export function decide(dev: Device, at = new Date()): Due | null {
  const { day, min } = localNow(dev.tz, at);
  if (dev.last_active_day === day || !isDaytime(min)) return null;
  const sentToday = dev.last_sent_day === day ? dev.sent_today : 0, moment = momentOf(dev, day);
  if (moment.inactive >= 21) return sentToday ? null : { kind: "goodbye", moment };
  if (tooSoon(dev, day, moment)) return null;
  if (sentToday === 0) return min >= dailyAt(dev) ? { kind: "daily", moment } : null;
  return sentToday === 1 && saverDue(dev, moment, min) ? { kind: "saver", moment } : null;
}

/** practised within 2 hours of our last reminder (the reward of the text picker) */
export const isWin = (dev: Device, at = Date.now()): boolean =>
  !!(dev.last_sent_at && dev.last_template && at - Date.parse(dev.last_sent_at) <= WIN_WINDOW_MS);

/** learn the reminder time from when they actually practise (moving average) */
export function learnTime(old: number | null, practiceMin: number): number {
  const m = Math.min(Math.max(practiceMin, DAY_START), LATEST_DAILY);
  return old == null ? m : Math.round(old * 0.7 + m * 0.3);
}
