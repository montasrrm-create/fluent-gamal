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
