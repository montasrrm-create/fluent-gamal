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
