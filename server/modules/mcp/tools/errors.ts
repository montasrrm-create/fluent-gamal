import { KEEP_DAYS } from "../../errorlog/index.ts";
import { READ_ONLY, STR, type Tool } from "../tool.ts";

const text = (v: unknown, max: number): string | null => typeof v === "string" && v ? v.slice(0, max) : null;

export const errorTools: Tool[] = [
  { name: "error_report", title: "Errors learners hit (grouped)",
    description: "Every failure learners meet is logged automatically: browser JavaScript errors, unknown pages, mic/recording and speech-to-text failures (mic_*), AI correction failures (check_*), voice (tts_*), lessons that fail to load (lesson_*), sign-in and sync problems (auth_*, sync_*), and every failed server answer or crash (server_*, incl. 401/403/404/5xx). " +
      "This returns them grouped by problem (fp = fingerprint), sorted by how many devices were affected, with event counts, signed-in users affected, first/last seen, an example message and page, plus totals and a per-day trend. " +
      "Use it to find what breaks most and problems nobody reported. Then call error_events with an fp for details (stack, browser, times). code accepts * as wildcard, e.g. mic_* or server_*.",
    inputSchema: { type: "object", additionalProperties: false, properties: {
      days: { type: "integer", minimum: 1, maximum: KEEP_DAYS, description: "Look back this many days (default 7, max 90)." },
      source: { type: "string", enum: ["client", "server"], description: "Only browser-side or only server-side errors." },
      code: STR("Only this error code, * = wildcard (e.g. mic_*, check_ai_quota, server_*)."),
      limit: { type: "integer", minimum: 1, maximum: 100, description: "Groups to return (default 20)." } } },
    annotations: READ_ONLY,
    run: ({ services }, a) => services.errorlog.report({ days: a.days, limit: a.limit, code: text(a.code, 60),
      source: a.source === "client" || a.source === "server" ? a.source : null }) },
  { name: "error_events", title: "Error events (details)",
    description: "Raw logged error events, newest first: time, code, message, stack, page, repeats (n), uid (only when signed in), device id, browser (ua) and site version. Filter by fp (from error_report) or by uid; with no filter, the latest events of everything.",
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
