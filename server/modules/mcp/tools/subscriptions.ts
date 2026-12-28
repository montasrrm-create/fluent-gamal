import { refuseAll } from "../../../core/refusal.ts";
import { AGAIN, isAgain, READ_ONLY, STR, type Tool } from "../tool.ts";

const emailOf = (v: unknown): string | null => typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? v.trim().toLowerCase() : null;
const BAD_EMAIL = "email: must be a valid email address";
function needEmail(v: unknown): string {
  const email = emailOf(v);
  if (!email) throw refuseAll([BAD_EMAIL]);
  return email;
}
function grantErrors(email: string | null, months: unknown, note: unknown): string[] {
  return [
    ...(email ? [] : [BAD_EMAIL]),
    ...(Number.isInteger(months) && (months as number) >= 1 && (months as number) <= 12 ? [] : ["months: must be an integer from 1 to 12"]),
    ...(note === undefined || (typeof note === "string" && note.length <= 500) ? [] : ["note: string up to 500 characters"]),
  ];
}

export const subscriptionTools: Tool[] = [
  { name: "grant_pro", title: "Give Pro to an email",
    description: "Grant the Pro plan to a learner's Google email for 1-12 months (the owner sells Pro manually, e.g. over WhatsApp). Works even if they have not signed up yet: it applies when they sign in with that email. Extending stacks: the new period starts when the current one ends.",
    inputSchema: { type: "object", additionalProperties: false, required: ["email", "months"], properties: {
      email: STR("The learner's Google account email."), months: { type: "integer", minimum: 1, maximum: 12, description: "Number of months, 1-12." },
      note: STR("Owner's private note, e.g. payment reference. Not shown to the learner."), again: AGAIN } },
    annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => {
      const email = emailOf(a.email), errors = grantErrors(email, a.months, a.note);
      if (errors.length) throw refuseAll(errors);
      return services.repeats.once(`grant|${email ?? ""}|${String(a.months)}`, isAgain(a.again), async () => {
        const { row, proUntil } = await services.subscriptions.grant(email ?? "", a.months as number, a.note as string | undefined);
        return { ok: true, granted: row, pro_until: proUntil, signed_up: !!row.user_id,
          ...(row.user_id ? {} : { note: "No account with this email yet; Pro starts counting now and applies when they sign in with this Google email." }) };
      });
    } },
  { name: "revoke_pro", title: "Remove Pro from an email",
    description: "End all active and upcoming Pro periods of this email now (history is kept). Only when the owner explicitly asked.",
    inputSchema: { type: "object", additionalProperties: false, required: ["email"], properties: { email: STR("The learner's email."), note: STR("Reason (private).") } },
    annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
    run: async ({ services }, a) => {
      const email = needEmail(a.email);
      const revoked = await services.subscriptions.revoke(email, typeof a.note === "string" ? a.note.slice(0, 500) : null);
      await services.repeats.forget(`grant|${email}|`);       // a new grant after a revoke is a new action
      return { ok: true, email, revoked_periods: revoked };
    } },
  { name: "list_subscriptions", title: "List Pro subscriptions",
    description: "Subscription periods (email, months, starts_at, ends_at, note, revoked_at, active). Optional filters: email, active.",
    inputSchema: { type: "object", additionalProperties: false, properties: { email: STR("Only this email."), active: { type: "boolean", description: "true = only the period running now, false = ended, revoked or upcoming (stacked) periods." } } },
    annotations: READ_ONLY,
    run: async ({ services }, a) => {
      const items = await services.subscriptions.list(a.email === undefined ? null : needEmail(a.email), typeof a.active === "boolean" ? a.active : null);
      return { count: items.length, items };
    } },
];
