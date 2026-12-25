// What every database must do for every repository. The same checks run on each engine (scripts/test-databases.mjs),
// so a new adapter is accepted when it passes this file. Each case: [name, work(db), {schema:false}?].
import assert from "node:assert/strict";
import { withTable } from "../../server/core/db/selfCreating.ts";
import { contentRepository } from "../../server/modules/content/content.repository.ts";
import { errorlogRepository } from "../../server/modules/errorlog/errorlog.repository.ts";
import { generatedRepository } from "../../server/modules/generated/generated.repository.ts";
import { identityRepository } from "../../server/modules/identity/identity.repository.ts";
import { notificationsRepository } from "../../server/modules/notifications/notifications.repository.ts";
import { progressRepository } from "../../server/modules/progress/progress.repository.ts";
import { subscriptionsRepository } from "../../server/modules/subscriptions/subscriptions.repository.ts";
import { tracksRepository } from "../../server/modules/tracks/tracks.repository.ts";

const ids = rows => rows.map(r => r.id);
const past = "2000-01-01T00:00:00.000Z", future = "2999-01-01T00:00:00.000Z";
const lesson = (id, o = {}) => ({ id, kind: "lesson", track: "hp", title: "درس", level: "B1", minutes: 12, tier: "pro", status: "published", sort: 10, data: '{"a":"؟\'?1"}', ...o });
const event = (o = {}) => ({ at: new Date().toISOString(), source: "client", code: "js_error", msg: "boom", stack: null, page: "/lesson",
  fp: "f1", n: 1, uid: null, dev: "d1", ua: "ua", ver: "1", ...o });

export const CASES = [
  ["adapter: placeholders never change text inside quotes; numbers come back as numbers", async db => {
    const r = await db.first("SELECT '?1 ? it''s' AS s, ?1 AS a, ?2 AS b", "x", "y");
    assert.deepEqual(r, { s: "?1 ? it's", a: "x", b: "y" });
    await db.run("INSERT INTO push_stats (template, sent, wins) VALUES (?, ?, ?)", "t", 5_000_000_000, 1);
    const c = await db.first("SELECT COUNT(*) AS c, SUM(sent) AS s, MAX(sent) AS m FROM push_stats");
    assert.deepEqual(c, { c: 1, s: 5_000_000_000, m: 5_000_000_000 });        // larger than 32 bits
    assert.equal(await db.run("UPDATE push_stats SET wins = 2 WHERE template = ?1", "nobody"), 0);
    assert.equal(await db.first("SELECT template FROM push_stats WHERE template = ?1", "nobody"), null);
    assert.deepEqual(await db.all("SELECT template FROM push_stats WHERE template = ?1", "nobody"), []);
  }],
  ["adapter: a batch is all or nothing", async db => {
    const add = id => ({ sql: "INSERT INTO push_stats (template, sent, wins) VALUES (?1, 0, 0)", args: [id] });
    await assert.rejects(db.batch([add("a"), add("b"), add("a")]));
    assert.equal((await db.first("SELECT COUNT(*) AS c FROM push_stats")).c, 0);
    await db.batch([add("a"), add("b")]);
    await db.batch([]);
    assert.equal((await db.first("SELECT COUNT(*) AS c FROM push_stats")).c, 2);
  }],
  ["adapter: a missing table is recognised, other errors are not swallowed", async db => {
    const error = await db.all("SELECT * FROM nowhere").then(() => null, e => e);
    assert.equal(db.isMissingTable(error), true);
    const other = await db.all("SELEKT 1").then(() => null, e => e);
    assert.equal(db.isMissingTable(other), false);
    await assert.rejects(withTable(db, [], () => db.all("SELEKT 1")));
    const rows = await withTable(db, ["CREATE TABLE IF NOT EXISTS later (n INTEGER)"], () => db.all("SELECT * FROM later"));
    assert.deepEqual(rows, []);
  }, { schema: false }],
  ["content: save, upsert, catalog, filters, status, tier, sort, move, remove", async db => {
    const repo = contentRepository(db);
    assert.equal(await repo.nextSort("lesson", "hp"), 10);
    await repo.save(lesson("hp-p01"));
    await repo.save(lesson("hp-p02", { status: "draft", sort: 20 }));
    const first = await repo.get("hp-p01");
    assert.equal(first.data, '{"a":"؟\'?1"}');
    assert.equal(first.minutes, 12);
    await repo.save(lesson("hp-p01", { title: "جديد", level: null, minutes: null }));
    const second = await repo.get("hp-p01");
    assert.deepEqual([second.title, second.level, second.minutes, second.created_at], ["جديد", null, null, first.created_at]);
    assert.deepEqual(ids(await repo.catalog()), ["hp-p01"]);
    assert.deepEqual(ids(await repo.list()), ["hp-p01", "hp-p02"]);
    assert.deepEqual(ids(await repo.list({ status: "draft" })), ["hp-p02"]);
    assert.deepEqual(ids(await repo.list({ kind: "grammar" })), []);
    assert.equal(await repo.nextSort("lesson", "hp"), 30);
    assert.equal(await repo.setStatus("hp-p02", "published"), 1);
    assert.equal(await repo.setTier("hp-p02", "free"), 1);
    assert.equal((await repo.get("hp-p02")).tier, "free");
    await repo.move("hp-p02", lesson("st-p01", { track: "st" }));
    assert.equal(await repo.get("hp-p02"), null);
    assert.equal((await repo.get("st-p01")).track, "st");
    assert.equal(await repo.remove("st-p01"), 1);
    await assert.rejects(repo.save(lesson("bad", { tier: "gold" })));
  }],
  ["errorlog: creates its table, saves a batch, reports, filters, prunes", async db => {
    const repo = errorlogRepository(db);
    assert.equal(await repo.countSince(past), 0);
    await repo.save([event({ at: "2001-01-01T00:00:00.000Z", fp: "old" })], null);
    await repo.save([event({ n: 3 }), event({ uid: "u1", dev: null }), event({ fp: "f2", code: "mic_ai_quota", source: "server" })], "2002-01-01T00:00:00.000Z");
    assert.equal(await repo.countSince(past), 3);
    const report = await repo.report({ since: past }, 10);
    assert.deepEqual(report.totals, { events: 5, groups: 2, users: 1, devices: 1 });
    assert.equal(report.groups[0].fp, "f1");
    assert.deepEqual([report.groups[0].events, report.groups[0].devices], [4, 2]);
    assert.equal(report.by_day.length, 1);
    assert.equal(report.by_day[0].events, 5);
    assert.equal((await repo.events({ since: past, code: "mic%", source: "server" }, 10)).length, 1);
    const [one] = await repo.events({ since: past, uid: "u1", fp: "f1" }, 10);
    assert.equal(typeof one.id, "number");
    assert.equal(one.n, 1);
    assert.equal((await repo.report({ since: future }, 10)).totals.events, 0);
  }, { schema: false }],
  ["errorlog: a batch with a bad event saves none of them", async db => {
    const repo = errorlogRepository(db);
    await assert.rejects(repo.save([event(), event({ code: null })], null));
    assert.equal(await repo.countSince(past), 0);
  }],
  ["generated: creates its table, stores exact bytes, the first writer wins", async db => {
    const repo = generatedRepository(db), bytes = Uint8Array.from({ length: 70_000 }, (_, i) => i % 256);
    assert.equal(await repo.get("tts/v1/x"), null);
    await repo.add("tts/v1/x", "tts", bytes);
    await repo.add("tts/v1/x", "tts", new Uint8Array([1]));
    const back = await repo.get("tts/v1/x");
    assert.ok(back instanceof Uint8Array);
    assert.deepEqual(back, bytes);
  }, { schema: false }],
  ["identity: upsert keeps created_at; admin keys", async db => {
    const repo = identityRepository(db);
    await repo.saveUser({ uid: "u1", email: "a@b.test", name: "A" });
    const before = await db.first("SELECT * FROM users WHERE id = ?1", "u1");
    await repo.saveUser({ uid: "u1", email: "c@d.test", name: null });
    const after = await db.first("SELECT * FROM users WHERE id = ?1", "u1");
    assert.deepEqual([after.email, after.name, after.plan, after.created_at], ["c@d.test", null, "free", before.created_at]);
    assert.equal(await repo.adminKey("h"), null);
    await db.run("INSERT INTO admin_keys (key_hash, label, created_at) VALUES (?1, ?2, ?3)", "h", "me", past);
    assert.deepEqual(await repo.adminKey("h"), { key_hash: "h", label: "me" });
    assert.equal(await repo.touchAdminKey("h"), 1);
  }],
  ["notifications: subscribe twice, update, stats, remove", async db => {
    const repo = notificationsRepository(db);
    const device = { token: "tok", uid: "u1", tz: "Africa/Cairo", remindMin: 1200, autoTime: 1, streak: 2, lastActiveDay: "2026-12-21" };
    await repo.save(device);
    await repo.save({ ...device, uid: null, lastActiveDay: null, streak: 3, remindMin: 60 });
    const dev = await repo.get("tok");
    assert.deepEqual([dev.user_id, dev.last_active_day, dev.streak, dev.remind_min, dev.enabled], ["u1", "2026-12-21", 3, 60, 1]);
    assert.equal((await repo.enabled()).length, 1);
    assert.equal(await repo.update("tok", { enabled: 0, last_sent_at: past, recent: "a,b" }), 1);
    assert.equal((await repo.enabled()).length, 0);
    await repo.countSent("t1"); await repo.countSent("t1"); await repo.countWin("t1");
    assert.deepEqual(await repo.stats(), [{ template: "t1", sent: 2, wins: 1 }]);
    assert.equal(await repo.remove("tok"), 1);
  }],
  ["progress: save then overwrite", async db => {
    const repo = progressRepository(db);
    assert.equal(await repo.get("u1"), null);
    await repo.save("u1", '{"xp":1}');
    await repo.save("u1", '{"xp":2}');
    assert.equal((await repo.get("u1")).data, '{"xp":2}');
  }],
  ["subscriptions: grant, link, active, history, revoke, list filters", async db => {
    const repo = subscriptionsRepository(db), users = identityRepository(db);
    const period = (id, o = {}) => ({ id, email: "a@b.test", user_id: null, plan: "pro", months: 1, starts_at: past, ends_at: future, note: null, created_at: past, revoked_at: null, ...o });
    await repo.insert(period("p1", { note: "first" }));
    await repo.insert(period("p2", { ends_at: past }));
    await users.saveUser({ uid: "u1", email: "A@B.test", name: "A" });
    assert.equal(await repo.userIdByEmail("a@b.test"), "u1");
    assert.equal(await repo.link("u1", "a@b.test"), 2);
    await repo.insert(period("p3", { user_id: "u1", created_at: future }));
    assert.equal((await db.first("SELECT plan FROM users WHERE id = ?1", "u1")).plan, "pro");
    assert.deepEqual(ids(await repo.active("u1", null)).sort(), ["p1", "p3"]);
    assert.equal((await repo.history("u1", null))[0].id, "p3");
    assert.equal(await repo.lastActiveEnd("a@b.test", past), future);
    assert.equal(await repo.lastActiveEnd("no@one.test", past), null);
    assert.equal((await repo.list(null, null)).length, 3);
    assert.equal((await repo.list("a@b.test", true)).length, 2);
    assert.deepEqual(ids(await repo.list(null, false)), ["p2"]);
    assert.equal(await repo.revoke("a@b.test", "refund"), 2);
    const notes = (await repo.list("a@b.test", false)).map(p => p.note).sort();
    assert.deepEqual(notes, [null, "first | refund", "refund"].sort());
    assert.equal(await repo.revoke("a@b.test", null), 0);
    assert.equal((await db.first("SELECT plan FROM users WHERE id = ?1", "u1")).plan, "free");
  }],
  ["tracks: creates its table, insert, update, order", async db => {
    const repo = tracksRepository(db);
    assert.deepEqual(await repo.list(), []);
    assert.equal(await repo.nextSort(), 10);
    const track = { id: "cc", name: "Call Center", desc: "سطر", icon: null, color: "#112233", sort: 10, metadata: { a: 1 } };
    await repo.insert(track);
    await repo.insert({ ...track, id: "rap", sort: 5, metadata: null });
    assert.deepEqual(ids(await repo.list()), ["rap", "cc"]);
    assert.equal(await repo.update({ ...track, name: "CC", desc: "" }), 1);
    const got = await repo.get("cc");
    assert.deepEqual([got.name, got.desc, got.metadata, got.sort], ["CC", "", { a: 1 }, 10]);
    await assert.rejects(repo.insert(track));
    assert.equal(await repo.get("zz"), null);
  }, { schema: false }],
  ["articles: a table of their own, created on first use, one list with the lessons", async db => {
    const repo = contentRepository(db), article = (id, o = {}) => lesson(id, { kind: "article", ...o });
    assert.equal(await repo.get("hp-a01"), null);
    assert.equal(await repo.nextSort("article", "hp"), 10);
    await repo.save(lesson("hp-p01"));
    await repo.save(article("hp-a01"));
    await repo.save(article("hp-a02", { status: "draft", sort: 20 }));
    assert.equal(await repo.nextSort("article", "hp"), 30);
    assert.deepEqual(ids(await repo.catalog()), ["hp-p01", "hp-a01"]);
    assert.deepEqual(ids(await repo.list({ kind: "article" })), ["hp-a01", "hp-a02"]);
    assert.equal(await repo.setStatus("hp-a02", "published"), 1);
    assert.equal(await repo.setTier("hp-a02", "free"), 1);
    assert.deepEqual([(await repo.get("hp-a02")).status, (await repo.get("hp-a02")).tier], ["published", "free"]);
    await repo.remove("hp-a01");
    assert.deepEqual(ids(await repo.catalog()), ["hp-p01", "hp-a02"]);
  }],
  ["labs: their own table too, next to an articles table that is already there", async db => {
    const repo = contentRepository(db), lab = (id, o = {}) => lesson(id, { kind: "lab", ...o });
    await repo.save(lesson("hp-a01", { kind: "article" }));
    await repo.save(lab("hp-lab01", { sort: 30 }));
    await repo.save(lab("hp-lab02", { sort: 10 }));
    assert.equal(await repo.nextSort("lab", "hp"), 40);
    assert.deepEqual(ids(await repo.list({ kind: "lab", track: "hp" })), ["hp-lab02", "hp-lab01"]);
    assert.deepEqual(ids(await repo.catalog()), ["hp-a01", "hp-lab02", "hp-lab01"]);
    await repo.remove("hp-lab02");
    assert.equal(await repo.get("hp-lab02"), null);
    assert.equal((await repo.get("hp-lab01")).kind, "lab");
  }],
];
