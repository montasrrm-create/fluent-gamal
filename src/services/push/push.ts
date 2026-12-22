// The daily reminder on this device (not synced: the token belongs to the browser). Server side: /api/push/*,
// see NOTIFICATIONS.md. Same storage as the old app ("fluent_push"), so reminders already on stay on.
import type { Api, ErrLog, Store } from "../contracts";
import { pointsToday, streakNow } from "../progress/levels";
import type { Progress } from "../progress/progress";
import type { Push, PushWin } from "./types";

const KEY = "fluent_push";
interface Saved { on: boolean; token?: string | null | undefined; min?: number | null | undefined; pinged?: string | null | undefined }
export interface PushDeps { api: Api; store: Store; log: ErrLog; progress: Progress; win: PushWin; now: () => number }

function readSaved(store: Store): Saved {
  const v = store.read(KEY);
  return v && typeof v === "object" ? { ...(v as object), on: Boolean((v as Saved).on) } : { on: false };
}
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function createPush({ api, store, log, progress, win, now }: PushDeps): Push {
  let openInstall: (() => void) | null = null;
  const listeners = new Set<() => void>(), emit = () => listeners.forEach(l => l());
  const save = (s: Saved) => { store.write(KEY, s); emit(); };
  const post = (sub: string, body: object) => api.send<{ ok?: boolean; error?: string }>("POST", `/api/push/${sub}`, body);
  const practisedToday = () => pointsToday(progress.get(), progress.today()) > 0;

  const subscribeBody = (token: string, min: number | null) => ({
    token, tz: win.timeZone(), remindMin: min, streak: streakNow(progress.get(), progress.today()),
    lastActiveDay: practisedToday() ? progress.today() : progress.get().streak.last,
  });

  /** tell the server once a day that the learner practised, so no reminder comes */
  async function ping(): Promise<void> {
    const p = readSaved(store), day = progress.today(), d = new Date(now());
    if (!p.on || !p.token || p.pinged === day || !practisedToday()) return;
    save({ ...p, pinged: day });
    const r = await post("activity", { token: p.token, day, min: d.getHours() * 60 + d.getMinutes(), streak: streakNow(progress.get(), day) });
    if (r.ok) return;
    save({ ...p, token: r.status === 404 ? null : p.token });
    if (r.status === 404) await refresh();
  }
  /** on every page load: keep the token fresh */
  async function refresh(): Promise<void> {
    const p = readSaved(store);
    if (!p.on || !win.supported || win.permission() !== "granted") return;
    try {
      const token = await win.token();
      if (token !== p.token && (await post("subscribe", subscribeBody(token, p.min ?? null))).ok) save({ ...p, token });
    } catch { /* offline: the next page load tries again */ }
  }
  async function start(): Promise<void> {
    await win.register();
    await refresh();
    await ping();
    let xp = progress.get().xp;
    progress.subscribe(s => { if (s.xp > xp) void ping(); xp = s.xp; });
  }
  win.onInstallOffer(open => { openInstall = open; emit(); });
  void start().catch((e: unknown) => log.log("sw_failed", message(e)));

  return {
    state() {
      const p = readSaved(store);
      return { on: p.on, minute: p.min ?? null, supported: win.supported, denied: win.supported && win.permission() === "denied", needsInstall: win.needsInstall, canInstall: openInstall !== null };
    },
    subscribe(l) { listeners.add(l); return () => { listeners.delete(l); }; },
    async enable() {
      try {
        if (!win.supported) throw new Error("unsupported");
        if (await win.ask() !== "granted") { emit(); return "denied"; }
        const token = await win.token(), r = await post("subscribe", subscribeBody(token, null));
        if (!r.ok) throw new Error(`subscribe ${r.status || r.error}`);
        save({ on: true, token, min: null, pinged: practisedToday() ? progress.today() : null });
        return "on";
      } catch (e) {
        log.log("push_enable_failed", message(e));
        return "failed";
      }
    },
    async disable() {
      const { token } = readSaved(store);
      save({ on: false });
      if (token) await post("unsubscribe", { token });
      await win.dropToken().catch(() => undefined);
    },
    async setMinute(minute) {
      const p = readSaved(store);
      if (!p.on || !(await post("settings", { token: p.token, enabled: true, remindMin: minute })).ok) return false;
      save({ ...p, min: minute });
      return true;
    },
    async test() {
      const r = await post("test", { token: readSaved(store).token });
      if (r.ok) return r.data.ok ? "sent" : r.data.error === "slow_down" ? "slow_down" : "failed";
      return r.error === "slow_down" ? "slow_down" : "failed";
    },
    install() { openInstall?.(); },
  };
}
