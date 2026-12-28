// AI apps sometimes send one call twice (a retry after a timeout, or the model asking again). Actions whose second run would
// add something are remembered for a day: the repeat gets the first answer, marked "already done", and changes nothing.
import { isObject, type JsonObject } from "../../core/http/request.ts";
import { refuse } from "../../core/refusal.ts";
import { nowIso } from "../../core/time.ts";
import type { RepeatsRepository } from "./repeats.repository.ts";

const KEEP_MS = 24 * 3600_000, STUCK_MS = 2 * 60_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

/** the same value whatever order its keys were written in */
export function stable(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(stable).join(",")}]`;
  if (!isObject(v)) return JSON.stringify(v) ?? "null";
  return `{${Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => `${JSON.stringify(k)}:${stable(v[k])}`).join(",")}}`;
}
export async function fingerprint(v: unknown): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(stable(v)));
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
}
export const alreadyDone = (first: JsonObject, at: string | null): JsonObject => ({ ...first, already_done: true, message: "اتنفذ بالفعل",
  next: `Nothing was done now: exactly this was already done${at ? ` at ${at}` : ""}, and the answer here is the first one. Tell the owner it is done; do not send it again. Only if the owner really wants it a SECOND time, send the same call with again:true.` });

export const repeatsService = (repo: RepeatsRepository) => {
  async function recall(key: string): Promise<JsonObject | null> {
    await repo.removeBefore(ago(KEEP_MS));
    const done = await repo.get(key);
    return done?.result ? alreadyDone(JSON.parse(done.result) as JsonObject, done.at) : null;
  }
  return {
    recall,
    remember: (key: string, answer: JsonObject) => repo.save(key, JSON.stringify(answer), nowIso()),
    /** something undid the action, so doing it again is a new action */
    forget: (start: string) => repo.removeStartingWith(start),
    /** runs the action once per key; a failed action is forgotten, so it can be tried again */
    async once(key: string, again: boolean, action: () => Promise<JsonObject>): Promise<JsonObject> {
      if (again) await repo.remove(key);
      const first = await recall(key);
      if (first) return first;
      const held = await repo.get(key);
      if (held && held.at < ago(STUCK_MS)) await repo.remove(key);           // the call that held it died
      if (!await repo.claim(key, nowIso()))
        throw refuse("this exact call is already running: do NOT send it again. Wait a minute, then read the item or the list to see the result.");
      try {
        const answer = await action();
        await repo.save(key, JSON.stringify(answer), nowIso());
        return answer;
      } catch (e) { await repo.remove(key); throw e; }
    },
  };
};
export type RepeatsService = ReturnType<typeof repeatsService>;
