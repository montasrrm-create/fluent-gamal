import { nowIso } from "../../core/time.ts";
import { HttpError } from "../../core/http/errors.ts";
import type { SendPush } from "./fcm.gateway.ts";
import type { Device, NotificationsRepository } from "./notifications.repository.ts";
import { pickTemplate, rememberTemplate, type TemplateStats } from "./picker.ts";
import { decide, isWin, learnTime, localNow } from "./schedule.ts";
import { fill, landingPage } from "./templates.ts";

export interface Subscription { token: string; tz: string; remindMin: number | null; streak: number; lastActiveDay: string | null }
const DEFAULT_REMIND = 20 * 60;

export const notificationsService = (repo: NotificationsRepository, send: SendPush | null) => {
  const sender = (): SendPush => { if (!send) throw new HttpError(503, "no_fcm_key"); return send; };
  const device = async (token: string): Promise<Device> => {
    const dev = await repo.get(token);
    if (!dev) throw new HttpError(404, "unknown_device");
    return dev;
  };
  /** @returns what happened to this device: null = nothing was due */
  async function remind(dev: Device, stats: TemplateStats[], origin: string): Promise<"sent" | "gone" | "errors" | null> {
    const due = decide(dev);
    if (!due) return null;
    const t = pickTemplate(due, stats, dev.recent), { day } = localNow(dev.tz), { streak } = due.moment;
    const result = await sender()(dev.token, { title: fill(t.title, streak), body: fill(t.body, streak), link: origin + landingPage(t.id), tag: due.kind });
    if (result === "gone") { await repo.remove(dev.token); return "gone"; }
    if (result !== "ok") return "errors";
    await repo.countSent(t.id);
    await repo.update(dev.token, { last_sent_day: day, sent_today: (dev.last_sent_day === day ? dev.sent_today : 0) + 1, last_sent_at: nowIso(),
      last_template: t.id, recent: rememberTemplate(dev.recent, t.id), ...(due.kind === "goodbye" ? { enabled: 0 } : {}) });
    return "sent";
  }
  return {
    device,
    /** called by the cron every 15 min; safe at any time: sends only what is due, never twice */
    async runDue(origin: string) {
      sender();
      const devices = await repo.enabled(), stats = await repo.stats();
      const out = { checked: devices.length, sent: 0, gone: 0, errors: 0 };
      for (const dev of devices) { const r = await remind(dev, stats, origin); if (r) out[r]++; }
      return out;
    },
    async subscribe(s: Subscription, uid: string | null) {
      const before = await repo.get(s.token);
      await repo.save({ ...s, uid, autoTime: s.remindMin === null ? 1 : 0, remindMin: s.remindMin ?? before?.remind_min ?? DEFAULT_REMIND });
    },
    /** first practice of the day */
    async activity(dev: Device, day: string, min: number, streak: number) {
      const learns = !!dev.auto_time && dev.last_active_day !== day, win = isWin(dev), cameBack = !dev.enabled && dev.last_template === "goodbye";
      if (win && dev.last_template) await repo.countWin(dev.last_template);
      await repo.update(dev.token, { last_active_day: day, streak, ...(learns ? { remind_min: learnTime(dev.remind_min, min) } : {}),
        ...(win ? { last_sent_at: null } : {}), ...(cameBack ? { enabled: 1 } : {}) });
    },
    settings: (dev: Device, enabled: boolean, remindMin: number | null) => repo.update(dev.token,
      { enabled: enabled ? 1 : 0, auto_time: remindMin === null ? 1 : 0, ...(remindMin === null ? {} : { remind_min: remindMin }) }),
    /** "send me one now" from the menu, at most once a minute */
    async sendTest(dev: Device, origin: string) {
      const push = sender();
      if (dev.last_template === "test" && Date.now() - Date.parse(dev.last_sent_at ?? "") < 60000) throw new HttpError(429, "slow_down");
      await repo.update(dev.token, { last_template: "test", last_sent_at: nowIso() });
      const res = await push(dev.token, { title: "التذكير شغال", body: "كده هنفكّرك كل يوم في وقتك. تقدر تغيّره أو تقفله من المنيو.", link: `${origin}/index.html?from=push`, tag: "test" });
      if (res === "gone") await repo.remove(dev.token);
      return { ok: res === "ok", res };
    },
    unsubscribe: (dev: Device) => repo.remove(dev.token),
  };
};
export type NotificationsService = ReturnType<typeof notificationsService>;
