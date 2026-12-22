/// <reference types="node" />
// A VPS (or any machine with Node 24) → the app. Settings come from the environment: see deploy/vps/.env.example.
import { readConfig } from "./node/config.ts";
import { startNodeHost } from "./node/server.ts";

const host = await startNodeHost(readConfig(process.env));
console.log(`fluentvibes listening on port ${host.port}`);

let stopping = false;
function stop(reason: string): void {
  if (stopping) return;
  stopping = true;
  console.log(`${reason}: finishing the requests in hand`);
  setTimeout(() => process.exit(1), 15_000).unref();           // a stuck request must not hold the restart for ever
  host.close().then(() => process.exit(0), e => { console.error(e); process.exit(1); });
}
for (const signal of ["SIGTERM", "SIGINT"] as const) process.on(signal, () => stop(signal));
process.on("message", message => { if (message === "shutdown") stop("shutdown message"); });   // process managers, and Windows
