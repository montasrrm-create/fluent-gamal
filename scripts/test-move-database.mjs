// The data move on a small made-up database: a D1-style export → PostgreSQL (PGlite behind a socket).
//   node scripts/test-move-database.mjs
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { PG_PARSERS } from "../server/core/db/postgres.ts";
import { schemaFiles } from "./lib/engines.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
let passed = 0, failed = 0;
const test = async (name, fn) => {
  try { await fn(); passed++; console.log("ok  ", name); }
  catch (e) { failed++; process.exitCode = 1; console.log("FAIL", name, "\n", e); }
};
const NOW = "2026-12-01T10:00:00.000Z", AUDIO = "00ff10ab";
const EXPORT = `PRAGMA defer_foreign_keys=TRUE;
${schemaFiles().join("\n")}
CREATE TABLE _cf_KV (key TEXT, value BLOB);
INSERT INTO "users" VALUES('u1','a@b.test','اسم فيه '' و ; و ?1','pro','${NOW}','${NOW}');
INSERT INTO "progress" VALUES('u1','{"xp":7}','${NOW}');
INSERT INTO "content" VALUES('hp-p01','lesson','hp','درس','B1',10,'free','published',10,'{}','${NOW}','${NOW}');
INSERT INTO "store" VALUES('tts/v1/abc','tts',X'${AUDIO}','${NOW}');
INSERT INTO "errors" VALUES(41,'${NOW}','client','js_error',NULL,NULL,NULL,'f',1,NULL,NULL,NULL,NULL);
INSERT INTO "push_stats" VALUES('t1',3000000000,2);
`;

mkdirSync(join(root, ".parity"), { recursive: true });                 // scratch stays inside the project, not in the system temp
const folder = mkdtempSync(join(root, ".parity", "move-"));
const file = join(folder, "export.sql");
writeFileSync(file, EXPORT);
const pg = new PGlite({ parsers: PG_PARSERS });
const socket = new PGLiteSocketServer({ db: pg, port: 0, host: "127.0.0.1", maxConnections: 5 });
let port = 0;
socket.addEventListener("listening", e => { port = e.detail.port; });
await socket.start();
const run = (...args) => new Promise(done => {
  const child = spawn(process.execPath, ["scripts/move-database.mjs", ...args], { cwd: root,
    env: { ...process.env, DATABASE_URL: `postgres://postgres:postgres@127.0.0.1:${port}/postgres?sslmode=disable` } });
  let out = "";
  child.stdout.on("data", d => { out += d; });
  child.stderr.on("data", d => { out += d; });
  child.on("exit", code => done({ code, out }));
});
const one = async sql => (await pg.query(sql)).rows[0];

try {
  await test("copies every row, text and bytes unchanged", async () => {
    const r = await run(file);
    assert.equal(r.code, 0, r.out);
    assert.match(r.out, /store: 1 rows copied, 1 in PostgreSQL/);
    assert.equal((await one("SELECT name FROM users")).name, "اسم فيه ' و ; و ?1");
    assert.deepEqual([...(await one("SELECT body FROM store")).body], [0x00, 0xff, 0x10, 0xab]);
    assert.equal((await one("SELECT sent FROM push_stats")).sent, 3_000_000_000);
    assert.equal((await one("SELECT data FROM progress")).data, '{"xp":7}');
  });
  await test("new error rows are numbered after the copied ones", async () => {
    await pg.query("INSERT INTO errors (at, source, code, fp) VALUES ('x','client','c','f')");
    assert.equal((await one("SELECT MAX(id) AS id FROM errors")).id, 42);
  });
  await test("a second run changes nothing unless --replace is given", async () => {
    const r = await run(file);
    assert.equal(r.code, 1);
    assert.match(r.out, /already has rows/);
    assert.equal((await one("SELECT COUNT(*) AS c FROM errors")).c, 2);
    const again = await run(file, "--replace");
    assert.equal(again.code, 0, again.out);
    assert.equal((await one("SELECT COUNT(*) AS c FROM errors")).c, 1);
  });
  await test("one bad row: nothing at all is changed", async () => {
    const source = join(folder, "bad.sqlite"), db = new DatabaseSync(source);
    db.exec("CREATE TABLE users (id TEXT, email TEXT, name TEXT, plan TEXT, created_at TEXT, last_seen TEXT); CREATE TABLE progress (user_id TEXT, data TEXT, updated_at TEXT);");
    db.exec("INSERT INTO users VALUES ('u2','x@y.test','n','free','a','b'); INSERT INTO progress VALUES ('u2', NULL, 'now');");
    db.close();
    const r = await run(source, "--replace");
    assert.equal(r.code, 1, r.out);
    assert.equal((await one("SELECT id FROM users")).id, "u1");
  });
  await test("a table or column it does not know stops the move", async () => {
    const other = join(folder, "other.sql");
    writeFileSync(other, "CREATE TABLE payments (id TEXT);");
    assert.match((await run(other)).out, /does not know: payments/);
    writeFileSync(other, "CREATE TABLE users (id TEXT, nickname TEXT); INSERT INTO users VALUES ('u', 'n');");
    assert.match((await run(other, "--replace")).out, /no column nickname/);
  });
} finally {
  await socket.stop();
  await pg.close();
  rmSync(folder, { recursive: true, force: true });
}
console.log(`\n${passed} passed, ${failed} failed`);
