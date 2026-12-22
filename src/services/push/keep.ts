// Keeps a reminder that is on working: a fresh token on every page load, and one «practised today» a day, so nobody
// is reminded after practising.
import { streakNow } from "../progress/levels";
import type { Device, PushDeps } from "./device";

async function refresh({ win }: PushDeps, d: Device): Promise<void> {
  const p = d.read();
  if (!p.on || !win.supported || win.permission() !== "granted") return;
  try {
    const token = await win.token();
    if (token !== p.token && (await d.subscribe(token, p.min ?? null)).ok) d.save({ ...p, token });
  } catch { /* offline: the next page load tries again */ }
}

async function ping(deps: PushDeps, d: Device): Promise<void> {
  const p = d.read(), day = deps.progress.today(), at = new Date(deps.now());
  if (!p.on || !p.token || p.pinged === day || !d.practisedToday()) return;
  d.save({ ...p, pinged: day });
  const r = await d.post("activity", { token: p.token, day, min: at.getHours() * 60 + at.getMinutes(), streak: streakNow(deps.progress.get(), day) });
  if (r.ok) return;
  d.save({ ...p, token: r.status === 404 ? null : p.token });
  if (r.status === 404) await refresh(deps, d);
}

/** once per page: register the service worker, then watch for points */
export async function keepWorking(deps: PushDeps, d: Device): Promise<void> {
  await deps.win.register();
  await refresh(deps, d);
  await ping(deps, d);
  let xp = deps.progress.get().xp;
  deps.progress.subscribe(s => { if (s.xp > xp) void ping(deps, d); xp = s.xp; });
}
