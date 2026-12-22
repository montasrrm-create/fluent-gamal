// The daily-reminder clock, the same on every host: something pokes the site every 15 minutes and the server sends only what
// is due (modules/notifications). Cloudflare: workers/fluentvibes-reminders.js. A VPS: platform/cron.ts.
export const REMINDERS_PATH = "/api/push/run";
export const REMINDERS_EVERY_MS = 15 * 60_000;

/** @returns one log line; never throws, the next tick tries again */
export async function pokeReminders(siteUrl: string): Promise<string> {
  try {
    const res = await fetch(new URL(REMINDERS_PATH, siteUrl), { method: "POST" });
    return `run: ${await res.text()}`;
  } catch (e) {
    return `run failed: ${(e as Error).message}`;
  }
}
