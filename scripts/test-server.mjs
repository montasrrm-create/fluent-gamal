// Runs every server test script; fails if one of them fails.   npm run test:server
import { spawnSync } from "node:child_process";
const SCRIPTS = ["api", "mcp", "errlog", "check", "stt", "tts", "store", "bidi-text", "bidi", "why"];
const failed = SCRIPTS.filter(name => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [`scripts/test-${name}.mjs`], { encoding: "utf8" });
  const summary = stdout.trim().split("\n").filter(l => /passed|failed/i.test(l)).at(-1) ?? "";
  console.log(`${status === 0 ? "ok  " : "FAIL"} ${name}: ${summary.trim()}`);
  if (status !== 0) console.log(stdout.split("\n").filter(l => l.includes("FAIL")).join("\n") + stderr);
  return status !== 0;
});
process.exitCode = failed.length ? 1 : 0;
