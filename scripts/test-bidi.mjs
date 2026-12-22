// The writing lint of mixed Arabic/English and the upload rules built on it (server/modules/authoring/text).
// The engine that lays the text out in the browser has its own tests: src/ui/text/*.test.ts
// Run: node scripts/test-bidi.mjs
import assert from "node:assert/strict";
import { bidiFix, bidiLint, EXAMPLE_GRAMMAR, validateGrammar } from "./lib/server.mjs";

let passed = 0;
const test = (name, fn) => { try { fn(); passed++; console.log("ok  ", name); } catch (e) { console.error("FAIL", name, "\n", e.message); process.exitCode = 1; } };

test("lint: rules and safe fixes", () => {
  assert.deepEqual(bidiLint("هل نحتاج Cache?").map(p => p.rule), ["W2b"]);
  assert.deepEqual(bidiLint("اسأل بعدها So what?"), []);
  assert.deepEqual(bidiLint("عن Architecture الـSystem").map(p => p.rule), ["W1"]);
  assert.equal(bidiFix("أعتقد, believe"), "أعتقد، believe");
  assert.equal(bidiFix("قول ٤ جمل"), "قول 4 جمل");
  assert.deepEqual(bidiLint("Plain English, ok?"), []);
});
test("uploads are refused when the Arabic/English writing rules are broken", () => {
  const ok = validateGrammar(JSON.parse(JSON.stringify(EXAMPLE_GRAMMAR)));
  assert.equal(ok.errors.filter(e => /Arabic|English|digits/.test(e) && /near/.test(e)).length, 0, ok.errors.join("\n"));
  const bad = JSON.parse(JSON.stringify(EXAMPLE_GRAMMAR)); bad.hook = "هل نحتاج Cache? فكّر فيها";
  assert.ok(validateGrammar(bad).errors.some(e => /^hook: .*؟/.test(e)), validateGrammar(bad).errors.join("\n"));
});

console.log(`\n${passed} passed${process.exitCode ? ", SOME FAILED" : ""}`);
