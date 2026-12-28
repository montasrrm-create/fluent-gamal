import { KEEP_DAYS } from "../../errorlog/index.ts";
import { READ_ONLY, STR, type Tool } from "../tool.ts";

const text = (v: unknown, max: number): string | null => typeof v === "string" && v ? v.slice(0, max) : null;

export const errorTools: Tool[] = [
  { name: "error_report", title: "Errors learners hit (grouped)",
    description: "Errors learners hit, grouped by problem (fp), most affected devices first: counts, users, first/last seen, example, per-day trend. Then error_events(fp) for details.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      days: { type: "integer", minimum: 1, maximum: KEEP_DAYS, description: "Look back this many days (default 7, max 90)." },
      source: { type: "string", enum: ["client", "server"], description: "Only browser-side or only server-side errors." },
      code: STR("Only this error code, * = wildcard (e.g. mic_*, check_ai_quota, server_*)."),
      limit: { type: "integer", minimum: 1, maximum: 100, description: "Groups to return (default 20)." } } },
    annotations: READ_ONLY,
    run: ({ services }, a) => services.errorlog.report({ days: a.days, limit: a.limit, code: text(a.code, 60),
      source: a.source === "client" || a.source === "server" ? a.source : null }) },
  { name: "error_events", title: "Error events (details)",
    description: "Raw error events, newest first (stack, page, browser, version). Filter by fp or uid.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      fp: STR("Fingerprint of one problem, from error_report."), uid: STR("Only this learner (Firebase uid)."),
      days: { type: "integer", minimum: 1, maximum: KEEP_DAYS, description: "Look back this many days (default 7)." },
      limit: { type: "integer", minimum: 1, maximum: 200, description: "Events to return (default 30)." } } },
    annotations: READ_ONLY,
    run: async ({ services }, a) => {
      const items = await services.errorlog.events({ fp: text(a.fp, 32), uid: text(a.uid, 128), days: a.days, limit: a.limit });
      return { count: items.length, items };
    } },
];
