// What this device remembers about its reminder ("fluent_push", the same as the old app, so reminders already on
// stay on), and how it talks to the server.
import type { Api, ErrLog, Store } from "../contracts";
import { pointsToday, streakNow } from "../progress/levels";
import type { Progress } from "../progress/progress";
import type { PushWin } from "./types";

const KEY = "fluent_push";
export interface PushDeps { api: Api; store: Store; log: ErrLog; progress: Progress; win: PushWin; now: () => number }
export interface Saved { on: boolean; token?: string | null | undefined; min?: number | null | undefined; pinged?: string | null | undefined }

export interface Device {
  read(): Saved;
  save(s: Saved): void;
  post(sub: string, body: object): ReturnType<Api["send"]>;
  /** put this browser's token on the server */
  subscribe(token: string, minute: number | null): ReturnType<Api["send"]>;
  practisedToday(): boolean;
}

export function createDevice({ api, store, progress, win }: PushDeps, changed: () => void): Device {
  const post = (sub: string, body: object) => api.send("POST", `/api/push/${sub}`, body);
  const practisedToday = () => pointsToday(progress.get(), progress.today()) > 0;
  return {
    read() {
      const v = store.read(KEY);
      return v && typeof v === "object" ? { ...(v as object), on: Boolean((v as Saved).on) } : { on: false };
    },
    save(s) { store.write(KEY, s); changed(); },
    post,
    practisedToday,
    subscribe: (token, minute) => post("subscribe", {
      token, tz: win.timeZone(), remindMin: minute, streak: streakNow(progress.get(), progress.today()),
      lastActiveDay: practisedToday() ? progress.today() : progress.get().streak.last,
    }),
  };
}
