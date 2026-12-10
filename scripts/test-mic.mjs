// Tests for the mic engine choice and the text-box auto-height (pure parts of js/common.js). Run: node scripts/test-mic.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = fs.readFileSync(root + "js/common.js", "utf8").replace(/\r\n/g, "\n");
const pick = re => { const m = src.match(re); assert.ok(m, String(re)); return m[0]; };
const ctx = vm.createContext({});
vm.runInContext([
  pick(/const LIVE_BROKEN_AT = .*\n/),
  pick(/function liveBrokenAt[\s\S]*?\n}\n/),
  pick(/function liveFailNext[\s\S]*?\n}\n/),
  pick(/function sttDownUntil[\s\S]*?\n}\n/),
  pick(/function micEngine[\s\S]*?\n}\n/),
  pick(/function liveText[\s\S]*?\n}\n/),
  pick(/function taHeight[\s\S]*?\n}\n/),
  "Object.assign(this, {liveBrokenAt, liveFailNext, sttDownUntil, micEngine, liveText, taHeight});"].join("\n"), ctx);
const { liveBrokenAt, liveFailNext, sttDownUntil, micEngine, liveText, taHeight } = ctx;

let passed = 0;
const test = (name, fn) => { try { fn(); passed++; console.log("ok  ", name); } catch (e) { console.error("FAIL", name, "\n", e.message); process.exitCode = 1; } };
const NOW = Date.UTC(2026, 11, 10, 14, 30);
const DAY = 864e5;

test("the browser engine is first whenever the browser has it", () => {
  assert.equal(micEngine({ sr: true, rec: true, broken: false, down: false }), "live");
  assert.equal(micEngine({ sr: true, rec: false, broken: true, down: false }), "live");   // nothing else to use
  assert.equal(micEngine({ sr: false, rec: true, broken: false, down: false }), "rec");
  assert.equal(micEngine({ sr: false, rec: false, broken: false, down: false }), "none");
});
test("server down (AI allowance used up) → live, even on a device marked broken", () => {
  assert.equal(micEngine({ sr: true, rec: true, broken: true, down: true }), "live");
  assert.equal(micEngine({ sr: true, rec: true, broken: true, down: false }), "rec");
});
test("ONE failure never marks the device (old 30-day lock is gone)", () => {
  assert.equal(liveBrokenAt(liveFailNext(null, "service-not-allowed", true, NOW), NOW), false);
  assert.equal(liveBrokenAt(liveFailNext(null, "no_audio", false, NOW), NOW), false);
  assert.equal(liveBrokenAt({ rec: 1, at: NOW - DAY, why: "no_audio" }, NOW), false);    // a record from the old lock is ignored
});
test("two real engine failures mark it; guesses need four; it expires after 3 days", () => {
  const two = liveFailNext(liveFailNext(null, "service-not-allowed", true, NOW), "service-not-allowed", true, NOW + 1000);
  assert.equal(liveBrokenAt(two, NOW + 2000), true);
  assert.equal(liveBrokenAt(two, NOW + 3 * DAY + 2000), false);
  let g = null; for (let k = 0; k < 3; k++) g = liveFailNext(g, "ended_silent", false, NOW + k);
  assert.equal(liveBrokenAt(g, NOW + 5), false);
  g = liveFailNext(g, "no_audio", false, NOW + 9);
  assert.equal(liveBrokenAt(g, NOW + 10), true);
  // an old failure (past the window) does not add up with a new one
  assert.equal(liveFailNext({ pts: 1.5, at: NOW - 4 * DAY }, "x", true, NOW).pts, 1);
});
test("server down lasts till the allowance comes back (00:00 UTC) or 10 min", () => {
  assert.equal(sttDownUntil("ai_quota", NOW), Date.UTC(2026, 11, 11));
  assert.equal(sttDownUntil("ai_quota", Date.UTC(2026, 11, 10, 23, 58)), Date.UTC(2026, 11, 10, 23, 58) + 10 * 60000);
  for (const c of ["ai_down", "network", "timeout", "offline"]) assert.equal(sttDownUntil(c, NOW), NOW + 10 * 60000);
  for (const c of ["too_long", "stt_415", "cancelled", undefined]) assert.equal(sttDownUntil(c, NOW), 0);
});
const R = (...xs) => xs.map(([t, f]) => Object.assign([{ transcript: t }], { isFinal: f }));
test("live words: finals + interims, rebuilt each time (no doubled or lost words)", () => {
  assert.deepEqual({ ...liveText(R(["I would", true], [" like to", false])) }, { fin: "I would", all: "I would like to" });
  assert.deepEqual({ ...liveText(R(["I would", true], ["like to invest", true])) }, { fin: "I would like to invest", all: "I would like to invest" });
  assert.deepEqual({ ...liveText(R(["", false])) }, { fin: "", all: "" });
  assert.deepEqual({ ...liveText([]) }, { fin: "", all: "" });
});
test("text box height: min, grows with the text, stops at max then scrolls", () => {
  assert.deepEqual({ ...taHeight(40, 76, 300) }, { h: 76, scroll: false });
  assert.deepEqual({ ...taHeight(120.4, 76, 300) }, { h: 121, scroll: false });
  assert.deepEqual({ ...taHeight(300.5, 76, 300) }, { h: 300, scroll: false });   // rounding is not overflow
  assert.deepEqual({ ...taHeight(480, 76, 300) }, { h: 300, scroll: true });
});
test("every text box: no manual resize in the CSS", () => {
  const css = fs.readFileSync(root + "css/style.css", "utf8");
  assert.match(css, /(^|\n)textarea\{[^}]*resize:none/);
  assert.doesNotMatch(css, /resize:\s*(both|vertical|horizontal)/);
});

console.log(`\n${passed} passed`);
