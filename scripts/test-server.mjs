// Runs every server test script, four at a time (each has its own database); fails if one of them fails.   npm run test:server
import { spawn } from "node:child_process";
const SCRIPTS = ["api", "mcp", "errlog", "check", "stt", "tts", "store", "bidi-text", "bidi", "why", "databases", "passage", "article", "lab", "ai-providers", "node-host", "move-database", "recordings"];
const run = name => new Promise(done => {
  let out = "", err = "";
  const p = spawn(process.execPath, [`scripts/test-${name}.mjs`]);
  p.stdout.on("data", d => { out += d; }); p.stderr.on("data", d => { err += d; });
  p.on("close", code => {
    const summary = out.trim().split("\n").filter(l => /passed|failed/i.test(l)).at(-1) ?? "";
    console.log(`${code === 0 ? "ok  " : "FAIL"} ${name}: ${summary.trim()}`);
    if (code !== 0) { console.log(out.split("\n").filter(l => l.includes("FAIL")).join("\n") + err); process.exitCode = 1; }
    done();
  });
});
const queue = [...SCRIPTS];
await Promise.all(Array.from({ length: 4 }, async () => { for (let n = queue.shift(); n; n = queue.shift()) await run(n); }));
