// The daily reminder on this device (not synced: the token belongs to the browser): what the learner can do with it.
// Server side: /api/push/*, see NOTIFICATIONS.md.
import { createDevice, type Device, type PushDeps } from "./device";
import { keepWorking } from "./keep";
import type { Push, TestResult } from "./types";

export type { PushDeps } from "./device";
const message = (e: unknown) => (e instanceof Error ? e.message : String(e));

async function enable({ win, log, progress }: PushDeps, d: Device, changed: () => void): Promise<"on" | "denied" | "failed"> {
  try {
    if (!win.supported) throw new Error("unsupported");
    if (await win.ask() !== "granted") { changed(); return "denied"; }
    const token = await win.token(), r = await d.subscribe(token, null);
    if (!r.ok) throw new Error(`subscribe ${r.status || r.error}`);
    d.save({ on: true, token, min: null, pinged: d.practisedToday() ? progress.today() : null });
    return "on";
  } catch (e) {
    log.log("push_enable_failed", message(e));
    return "failed";
  }
}

async function test(d: Device): Promise<TestResult> {
  const r = await d.post("test", { token: d.read().token }), said = r.ok ? r.data as { ok?: boolean; error?: string } : { error: r.error };
  return said.ok ? "sent" : said.error === "slow_down" ? "slow_down" : "failed";
}

export function createPush(deps: PushDeps): Push {
  const { win, log } = deps, listeners = new Set<() => void>();
  const changed = () => listeners.forEach(l => l()), d = createDevice(deps, changed);
  let openInstall: (() => void) | null = null;
  win.onInstallOffer(open => { openInstall = open; changed(); });
  void keepWorking(deps, d).catch((e: unknown) => log.log("sw_failed", message(e)));

  return {
    state() {
      const p = d.read();
      return { on: p.on, minute: p.min ?? null, supported: win.supported, denied: win.supported && win.permission() === "denied", needsInstall: win.needsInstall, canInstall: openInstall !== null };
    },
    subscribe(l) { listeners.add(l); return () => { listeners.delete(l); }; },
    enable: () => enable(deps, d, changed),
    async disable() {
      const { token } = d.read();
      d.save({ on: false });
      if (token) await d.post("unsubscribe", { token });
      await win.dropToken().catch(() => undefined);
    },
    async setMinute(minute) {
      const p = d.read();
      if (!p.on || !(await d.post("settings", { token: p.token, enabled: true, remindMin: minute })).ok) return false;
      d.save({ ...p, min: minute });
      return true;
    },
    test: () => test(d),
    install() { openInstall?.(); },
  };
}
