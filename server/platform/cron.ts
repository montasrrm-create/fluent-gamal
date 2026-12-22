/// <reference types="node" />
// The reminder clock for a VPS. Run ONE of these, however many app processes there are:  APP_URL=http://app:8080 node server/platform/cron.ts
import { pokeReminders, REMINDERS_EVERY_MS } from "./reminders.ts";

const site = process.env.APP_URL;
if (!site) { console.error("APP_URL is not set"); process.exit(1); }

const tick = async () => console.log(await pokeReminders(site));
const timer = setInterval(tick, REMINDERS_EVERY_MS);
for (const signal of ["SIGTERM", "SIGINT"] as const) process.on(signal, () => { clearInterval(timer); process.exit(0); });
// the app may still be starting: the first run waits half a minute
setTimeout(tick, 30_000);
