import type { Api } from "../contracts";
import { createProgress } from "../progress/progress";
import { addXP } from "../progress/rules";
import { createStore, memoryBackend } from "../storage/store";
import { createPush } from "./push";
import type { PushWin } from "./types";

function setup(saved: Record<string, string> = {}, over: Partial<PushWin> = {}, status = 200) {
  const sent: string[] = [];
  const api = { send: async (_m: string, path: string) => { sent.push(path); return status === 200 ? { ok: true, status, data: { ok: true } } : { ok: false, status, error: "x" }; } } as unknown as Api;
  const store = createStore(memoryBackend(saved)), now = () => new Date(2026, 11, 22, 10).getTime();
  const progress = createProgress({ store, now }), log = { log: vi.fn(), flush: async () => undefined };
  const win: PushWin = { supported: true, permission: () => "granted", ask: async () => "granted", needsInstall: false, timeZone: () => "Africa/Cairo",
    register: async () => undefined, token: async () => "tok", dropToken: async () => undefined, onInstallOffer: () => undefined, ...over };
  return { push: createPush({ api, store, log, progress, win, now }), sent, progress, log };
}

test("turning it on subscribes this device; practising tells the server once a day", async () => {
  const { push, sent, progress } = setup();
  expect(await push.enable()).toBe("on");
  expect(push.state()).toMatchObject({ on: true, minute: null });
  progress.update(s => addXP(s, 5, progress.today()));
  progress.update(s => addXP(s, 5, progress.today()));
  await vi.waitFor(() => expect(sent).toEqual(["/api/push/subscribe", "/api/push/activity"]));
});

test("refused permission or a server error is reported, never thrown", async () => {
  expect(await setup({}, { ask: async () => "denied" }).push.enable()).toBe("denied");
  const bad = setup({}, {}, 500);
  expect(await bad.push.enable()).toBe("failed");
  expect(bad.log.log).toHaveBeenCalledWith("push_enable_failed", "subscribe 500");
});

test("reminders turned on in the old app stay on, with their time", async () => {
  const { push, sent } = setup({ fluent_push: JSON.stringify({ on: true, token: "old", min: 600 }) });
  expect(push.state()).toMatchObject({ on: true, minute: 600 });
  await vi.waitFor(() => expect(sent).toEqual(["/api/push/subscribe"]));   // the token changed
});
