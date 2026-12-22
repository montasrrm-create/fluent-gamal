// Test-only fakes for sync: an Auth whose state the test sets, an Api that answers from a script
// (optionally held until the test releases it), a timer the test ticks, and a page-hide hook the test fires.
import type { Api, ApiResult, Auth, AuthState, ErrLog } from "../contracts";
import { createStore, memoryBackend } from "../storage/store";
import { createProgress } from "../progress/progress";
import { STORAGE_KEY } from "../progress/state";
import { createSync, type SyncDeps } from "./sync";

export const user = (uid: string) => ({ uid, name: uid, email: `${uid}@x.test`, photo: "" });

export function fakeAuth(initial: AuthState = { status: "guest" }) {
  let s = initial;
  const ls = new Set<(s: AuthState) => void>();
  const auth: Auth = {
    state: () => s,
    subscribe(l) { ls.add(l); return () => { ls.delete(l); }; },
    token: () => Promise.resolve(s.status === "signed-in" ? "tok" : null),
    signInWithGoogle: () => Promise.resolve("ok"),
    signOut: () => Promise.resolve(),
  };
  const set = (next: AuthState) => { s = next; ls.forEach(l => l(s)); };
  return { auth, set, signIn: (uid: string) => set({ status: "signed-in", user: user(uid) }), signOut: () => set({ status: "guest" }) };
}

export interface Call { method: string; body?: unknown; keepalive?: boolean }
type Answer = ApiResult<unknown>;

export function fakeApi() {
  const calls: Call[] = [];
  const answers: Record<string, Answer[]> = { GET: [], PUT: [] };
  const held: (() => void)[] = [];
  let hold = false;
  const answer = (method: string): Promise<Answer> => {
    const a = answers[method]?.shift() ?? { ok: true, status: 200, data: method === "GET" ? { data: null } : { ok: true } };
    if (!hold) return Promise.resolve(a);
    return new Promise(res => held.push(() => res(a)));
  };
  const api: Api = {
    get: <T>() => { calls.push({ method: "GET" }); return answer("GET") as Promise<ApiResult<T>>; },
    send: <T>(method: "POST" | "PUT" | "DELETE", _path: string, body?: unknown, o?: { keepalive?: boolean }) => {
      calls.push({ method, body, keepalive: o?.keepalive });
      return answer(method) as Promise<ApiResult<T>>;
    },
    upload: async () => ({ ok: false, status: 0, error: "unused" }), blob: () => Promise.resolve({ ok: false, status: 0, error: "network" }),
  };
  return {
    api, calls, answers,
    puts: () => calls.filter(c => c.method === "PUT"),
    gets: () => calls.filter(c => c.method === "GET"),
    hold() { hold = true; },
    release() { hold = false; held.splice(0).forEach(f => f()); },
  };
}

export function fakeLog(): ErrLog & { codes: string[]; msgs: (string | undefined)[] } {
  const codes: string[] = [], msgs: (string | undefined)[] = [];
  return { codes, msgs, log(code, msg) { codes.push(code); msgs.push(msg); }, flush: () => Promise.resolve() };
}

/** a whole sync over the real Progress (memory store) and the fakes above */
export function setup(opts: { auth?: AuthState; saved?: Record<string, unknown> } = {}) {
  const store = createStore(memoryBackend(opts.saved ? { [STORAGE_KEY]: JSON.stringify(opts.saved) } : {}));
  const progress = createProgress({ store, now: () => new Date(2026, 11, 10, 12).getTime() });
  const a = fakeAuth(opts.auth), net = fakeApi(), log = fakeLog();
  let tickFn: () => void = () => undefined, hideFn: () => void = () => undefined;
  const deps: SyncDeps = {
    auth: a.auth, api: net.api, progress, log,
    timers: { every: fn => { tickFn = fn; return () => { tickFn = () => undefined; }; } },
    onPageHide: fn => { hideFn = fn; return () => { hideFn = () => undefined; }; },
  };
  const sync = createSync(deps);
  return { sync, progress, a, net, log, tick: () => tickFn(), hide: () => hideFn() };
}

/** let every pending promise settle */
export const flush = () => new Promise(r => setTimeout(r, 0));
