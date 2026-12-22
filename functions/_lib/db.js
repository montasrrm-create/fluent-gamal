// ALL SQL lives in this file (rule from SAAS.md): moving to Postgres later = rewrite this layer only.
// Standard SQL; "INSERT ... ON CONFLICT DO UPDATE" works on SQLite (D1) and Postgres.
const now = () => new Date().toISOString();

export function db(env) {
  const D = env.DB;
  return {
    upsertUser(u) {
      return D.prepare(
        `INSERT INTO users (id, email, name, created_at, last_seen) VALUES (?1, ?2, ?3, ?4, ?4)
         ON CONFLICT (id) DO UPDATE SET email = excluded.email, name = excluded.name, last_seen = excluded.last_seen`
      ).bind(u.uid, u.email, u.name, now()).run();
    },
    getProgress(uid) {
      return D.prepare(`SELECT data, updated_at FROM progress WHERE user_id = ?1`).bind(uid).first();
    },
    putProgress(uid, json) {
      return D.prepare(
        `INSERT INTO progress (user_id, data, updated_at) VALUES (?1, ?2, ?3)
         ON CONFLICT (user_id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`
      ).bind(uid, json, now()).run();
    },
  };
}

// ----- daily reminders (push) -----
export function pushDb(env) {
  const D = env.DB;
  return {
    get(token) { return D.prepare(`SELECT * FROM push_devices WHERE token = ?1`).bind(token).first(); },
    upsert(o) {
      return D.prepare(
        `INSERT INTO push_devices (token, user_id, tz, remind_min, auto_time, enabled, streak, last_active_day, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, 1, ?6, ?7, ?8, ?8)
         ON CONFLICT (token) DO UPDATE SET user_id = COALESCE(excluded.user_id, push_devices.user_id), tz = excluded.tz,
           remind_min = excluded.remind_min, auto_time = excluded.auto_time, enabled = 1,
           streak = excluded.streak, last_active_day = COALESCE(excluded.last_active_day, push_devices.last_active_day), updated_at = excluded.updated_at`
      ).bind(o.token, o.uid, o.tz, o.remindMin, o.autoTime, o.streak, o.lastActiveDay, now()).run();
    },
    update(token, fields) {
      const keys = Object.keys(fields);
      const sets = keys.map((k, i) => `${k} = ?${i + 2}`).join(", ");
      return D.prepare(`UPDATE push_devices SET ${sets}, updated_at = ?${keys.length + 2} WHERE token = ?1`)
        .bind(token, ...keys.map(k => fields[k]), now()).run();
    },
    remove(token) { return D.prepare(`DELETE FROM push_devices WHERE token = ?1`).bind(token).run(); },
    enabled() { return D.prepare(`SELECT * FROM push_devices WHERE enabled = 1`).all().then(r => r.results || []); },
    stats() { return D.prepare(`SELECT * FROM push_stats`).all().then(r => r.results || []); },
    countSent(t) {
      return D.prepare(`INSERT INTO push_stats (template, sent, wins) VALUES (?1, 1, 0)
        ON CONFLICT (template) DO UPDATE SET sent = push_stats.sent + 1`).bind(t).run();
    },
    countWin(t) { return D.prepare(`UPDATE push_stats SET wins = wins + 1 WHERE template = ?1`).bind(t).run(); },
  };
}

// ----- AI-authored content (lessons / grammar units) + admin keys for the MCP server -----
const META = `id, kind, track, title, level, minutes, tier, sort`;
export function contentDb(env) {
  const D = env.DB;
  return {
    /** published items, metadata only (public catalog) */
    catalog() {
      return D.prepare(`SELECT ${META} FROM content WHERE status = 'published' ORDER BY kind, track, sort, id`)
        .all().then(r => r.results || []);
    },
    /** admin listing; every filter optional */
    list({ kind = null, track = null, status = null } = {}) {
      return D.prepare(
        `SELECT ${META}, status, created_at, updated_at FROM content
         WHERE (?1 IS NULL OR kind = ?1) AND (?2 IS NULL OR track = ?2) AND (?3 IS NULL OR status = ?3)
         ORDER BY kind, track, sort, id`
      ).bind(kind, track, status).all().then(r => r.results || []);
    },
    get(id) { return D.prepare(`SELECT * FROM content WHERE id = ?1`).bind(id).first(); },
    nextSort(kind, track) {
      return D.prepare(`SELECT COALESCE(MAX(sort), 0) + 10 AS s FROM content WHERE kind = ?1 AND track = ?2`)
        .bind(kind, track).first().then(r => (r ? r.s : 10));
    },
    upsert(c) {
      const t = now();
      return D.prepare(
        `INSERT INTO content (id, kind, track, title, level, minutes, tier, status, sort, data, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?11)
         ON CONFLICT (id) DO UPDATE SET kind = excluded.kind, track = excluded.track, title = excluded.title,
           level = excluded.level, minutes = excluded.minutes, tier = excluded.tier, status = excluded.status,
           sort = excluded.sort, data = excluded.data, updated_at = excluded.updated_at`
      ).bind(c.id, c.kind, c.track, c.title, c.level, c.minutes, c.tier, c.status, c.sort, c.data, t).run();
    },
    setStatus(id, status) {
      return D.prepare(`UPDATE content SET status = ?2, updated_at = ?3 WHERE id = ?1`).bind(id, status, now()).run()
        .then(r => (r.meta && r.meta.changes) || 0);
    },
    setTier(id, tier) {
      return D.prepare(`UPDATE content SET tier = ?2, updated_at = ?3 WHERE id = ?1`).bind(id, tier, now()).run()
        .then(r => (r.meta && r.meta.changes) || 0);
    },
    remove(id) {
      return D.prepare(`DELETE FROM content WHERE id = ?1`).bind(id).run().then(r => (r.meta && r.meta.changes) || 0);
    },
    /** change a lesson's id (and so its track) or a unit's track: write the new row first, then drop the old one (never lose content) */
    async move(oldId, row) {
      await this.upsert(row);
      if (oldId !== row.id) await this.remove(oldId);
    },
    /** admin key lookup by hex SHA-256 */
    keyByHash(hash) { return D.prepare(`SELECT key_hash, label FROM admin_keys WHERE key_hash = ?1`).bind(hash).first(); },
    touchKey(hash) { return D.prepare(`UPDATE admin_keys SET last_used_at = ?2 WHERE key_hash = ?1`).bind(hash, now()).run(); },
  };
}

// ----- extra tracks created through the MCP server (migrations/0006); built-in tracks live in data/tracks.js -----
const TRACK_COLS = `id, name, descr, icon, color, sort, metadata, created_at, updated_at`;
// same as migrations/0006_tracks.sql; the table is also created on first use (like errors / store), so deploying never depends on running a migration first
const TRACKS_CREATE = `CREATE TABLE IF NOT EXISTS tracks (id TEXT PRIMARY KEY, name TEXT NOT NULL, descr TEXT NOT NULL DEFAULT '', icon TEXT, color TEXT,
  sort INTEGER NOT NULL DEFAULT 0, metadata TEXT, created_at TEXT NOT NULL, updated_at TEXT NOT NULL)`;
export function trackDb(env) {
  const D = env.DB;
  const withTable = async fn => {
    try { return await fn(); }
    catch (e) {
      if (!/no such table/i.test(String(e && e.message))) throw e;
      await D.prepare(TRACKS_CREATE).run();
      return fn();
    }
  };
  const shape = r => r && { id: r.id, name: r.name, desc: r.descr, icon: r.icon, color: r.color, sort: r.sort,
    metadata: r.metadata ? JSON.parse(r.metadata) : null, created_at: r.created_at, updated_at: r.updated_at };
  return {
    list() { return withTable(() => D.prepare(`SELECT ${TRACK_COLS} FROM tracks ORDER BY sort, id`).all().then(r => (r.results || []).map(shape))); },
    get(id) { return withTable(async () => shape(await D.prepare(`SELECT ${TRACK_COLS} FROM tracks WHERE id = ?1`).bind(id).first())); },
    /** tracks with at least one published item: what learners may see */
    listPublic() {
      return withTable(() => D.prepare(`SELECT ${TRACK_COLS} FROM tracks t WHERE EXISTS
        (SELECT 1 FROM content c WHERE c.track = t.id AND c.status = 'published') ORDER BY sort, id`)
        .all().then(r => (r.results || []).map(shape)));
    },
    nextSort() { return withTable(() => D.prepare(`SELECT COALESCE(MAX(sort), 0) + 10 AS s FROM tracks`).first().then(r => (r ? r.s : 10))); },
    insert(t) {
      const n = now();
      return withTable(() => D.prepare(`INSERT INTO tracks (${TRACK_COLS}) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?8)`)
        .bind(t.id, t.name, t.desc, t.icon ?? null, t.color ?? null, t.sort, t.metadata ? JSON.stringify(t.metadata) : null, n).run());
    },
    update(t) {
      return withTable(() => D.prepare(`UPDATE tracks SET name = ?2, descr = ?3, icon = ?4, color = ?5, sort = ?6, metadata = ?7, updated_at = ?8 WHERE id = ?1`)
        .bind(t.id, t.name, t.desc, t.icon ?? null, t.color ?? null, t.sort, t.metadata ? JSON.stringify(t.metadata) : null, now()).run()
        .then(r => (r.meta && r.meta.changes) || 0));
    },
  };
}

// ----- Pro subscriptions (granted by the owner via MCP; see migrations/0003) -----
const addMonths = (iso, m) => { const d = new Date(iso); const day = d.getUTCDate(); d.setUTCMonth(d.getUTCMonth() + m);
  if (d.getUTCDate() < day) d.setUTCDate(0); return d.toISOString(); };   // 31 Jan + 1 month = 28/29 Feb
export function subsDb(env) {
  const D = env.DB;
  const ACTIVE = `revoked_at IS NULL AND ends_at > ?1`;
  return {
    /** attach rows granted to this verified email before the user signed up */
    link(uid, email) {
      return D.prepare(`UPDATE subscriptions SET user_id = ?1 WHERE email = ?2 AND user_id IS NULL`).bind(uid, email).run();
    },
    /** active rows for a uid and/or verified email (email may be null) */
    active(uid, email) {
      return D.prepare(`SELECT * FROM subscriptions WHERE ${ACTIVE} AND (user_id = ?2 OR email = ?3) ORDER BY ends_at`)
        .bind(now(), uid, email).all().then(r => r.results || []);
    },
    history(uid, email) {
      return D.prepare(`SELECT * FROM subscriptions WHERE user_id = ?1 OR email = ?2 ORDER BY created_at DESC`)
        .bind(uid, email).all().then(r => r.results || []);
    },
    /** new period after the latest active one for this email (stacking) */
    async grant(email, months, note) {
      const t = now();
      const last = await D.prepare(`SELECT MAX(ends_at) AS e FROM subscriptions WHERE ${ACTIVE} AND email = ?2`).bind(t, email).first();
      const starts = last && last.e && last.e > t ? last.e : t;
      const u = await D.prepare(`SELECT id FROM users WHERE LOWER(email) = ?1`).bind(email).first();
      const row = { id: crypto.randomUUID(), email, user_id: u ? u.id : null, plan: "pro", months, starts_at: starts,
        ends_at: addMonths(starts, months), note: note || null, created_at: t, revoked_at: null };
      await D.prepare(`INSERT INTO subscriptions (id, email, user_id, plan, months, starts_at, ends_at, note, created_at)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`)
        .bind(row.id, row.email, row.user_id, row.plan, row.months, row.starts_at, row.ends_at, row.note, row.created_at).run();
      if (u) await D.prepare(`UPDATE users SET plan = 'pro' WHERE id = ?1`).bind(u.id).run();   // mirror only
      return row;
    },
    /** revoke every active (and future, stacked) period of this email */
    async revoke(email, note) {
      const t = now();
      const r = await D.prepare(`UPDATE subscriptions SET revoked_at = ?1,
          note = CASE WHEN ?3 IS NULL THEN note ELSE COALESCE(note || ' | ', '') || ?3 END
        WHERE ${ACTIVE} AND email = ?2`).bind(t, email, note || null).run();
      await D.prepare(`UPDATE users SET plan = 'free' WHERE LOWER(email) = ?1`).bind(email).run();
      return (r.meta && r.meta.changes) || 0;
    },
    list({ email = null, active = null } = {}) {
      return D.prepare(`SELECT * FROM subscriptions WHERE (?2 IS NULL OR email = ?2)
          AND (?3 IS NULL OR (?3 = 1 AND revoked_at IS NULL AND starts_at <= ?1 AND ends_at > ?1)
            OR (?3 = 0 AND NOT (revoked_at IS NULL AND starts_at <= ?1 AND ends_at > ?1)))
        ORDER BY email, starts_at`).bind(now(), email, active === null ? null : active ? 1 : 0).all().then(r => r.results || []);
    },
  };
}
