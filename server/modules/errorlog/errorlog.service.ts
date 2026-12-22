import { fingerprint, hideSecrets, toEvent, type Source } from "./event.ts";
import type { ErrorlogRepository } from "./errorlog.repository.ts";

export const KEEP_DAYS = 90;
const DAY_CAP = 20000;                 // rows a day, a guard against spam
const MAX_EVENTS = 25;                 // per report
const daysAgo = (days: number) => new Date(Date.now() - days * 864e5).toISOString();
const clamp = (v: unknown, fallback: number, max: number) => Math.min(Math.max(Number(v) || fallback, 1), max);

function need(repo: ErrorlogRepository | null): ErrorlogRepository {
  if (!repo) throw new Error("Database not configured");
  return repo;
}

/** rows written before keys were hidden: cleaned before anyone reads them */
const clean = (repo: ErrorlogRepository) => repo.rewritePages("%/mcp/%", hideSecrets);

export const errorlogService = (repo: ErrorlogRepository | null) => ({
  /** stores events; never throws (logging must not break anything). Returns how many were saved. */
  async log(events: unknown[], source: Source, uid: string | null = null): Promise<number> {
    if (!repo || !events.length) return 0;
    try {
      const rows = events.slice(0, MAX_EVENTS).map(e => toEvent(e, source)).filter(e => e !== null);
      if (!rows.length) return 0;
      if (await repo.countSince(new Date().toISOString().slice(0, 10)) >= DAY_CAP) return 0;
      const stored = await Promise.all(rows.map(async e => ({ ...e, uid, fp: await fingerprint(e.source, e.code, e.msg, e.page) })));
      await repo.save(stored, Math.random() < 0.02 ? daysAgo(KEEP_DAYS) : null);
      return rows.length;
    } catch { return 0; }
  },
  /** groups of the same problem, most widespread first; code accepts * as wildcard */
  async report(o: { days?: unknown; source?: string | null; code?: string | null; limit?: unknown }) {
    const filter = { since: daysAgo(clamp(o.days, 7, KEEP_DAYS)), source: o.source, code: o.code?.replace(/\*/g, "%") };
    await clean(need(repo));
    return { days: Number(o.days) || 7, ...await need(repo).report(filter, clamp(o.limit, 20, 100)) };
  },
  /** raw events of one group or one learner (or the latest of everything), newest first */
  async events(o: { fp?: string | null; uid?: string | null; days?: unknown; limit?: unknown }) {
    await clean(need(repo));
    return need(repo).events({ since: daysAgo(clamp(o.days, 7, KEEP_DAYS)), fp: o.fp, uid: o.uid }, clamp(o.limit, 30, 200));
  },
});
export type ErrorlogService = ReturnType<typeof errorlogService>;
