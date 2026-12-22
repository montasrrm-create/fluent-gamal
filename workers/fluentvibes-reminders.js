/* global console, Response */
// Cloudflare Worker "fluentvibes-reminders" (montasrrm account), cron: */15 * * * *
// It only pokes the site's API; the reminder logic is in server/modules/notifications, the poke in server/platform/reminders.ts.
// It imports that file, so deploy it with wrangler (it bundles the import), not by pasting into the dashboard.
import { pokeReminders } from "../server/platform/reminders.ts";

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(pokeReminders("https://fluent-gamal.pages.dev").then(line => console.log(line)));
  },
  async fetch() {
    return new Response("FluentVibes daily reminders: runs every 15 minutes.", { headers: { "content-type": "text/plain; charset=utf-8" } });
  },
};
