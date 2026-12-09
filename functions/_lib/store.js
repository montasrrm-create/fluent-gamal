// Permanent store shared by EVERY user and every Cloudflare data center: one D1 table, `store`.
// Anything expensive that depends only on its input (TTS audio, AI corrections) is made once, saved here
// under a hash of that input, and served from here forever after. The edge cache (caches.default) stays
// in front as a fast copy, but it is per data center and gets evicted, so it is never the only copy.
// Keys carry the generator's version (TTS_VERSION / CHECK_VERSION): bumping it starts fresh entries.
// The table creates itself on first use (same SQL as migrations/0004_store.sql), so no console step is needed.

const CREATE = `CREATE TABLE IF NOT EXISTS store (
  k          TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,
  body       BLOB NOT NULL,
  created_at TEXT NOT NULL
)`;

async function withTable(D, fn) {
  try { return await fn(); }
  catch (e) {
    if (!/no such table/i.test(String(e && e.message))) throw e;
    await D.prepare(CREATE).run();
    return fn();
  }
}

// D1 has returned BLOBs both as number[] and as ArrayBuffer over time; accept either (and text).
function toBytes(v) {
  if (v == null) return null;
  if (v instanceof Uint8Array) return v;
  if (v instanceof ArrayBuffer) return new Uint8Array(v);
  if (ArrayBuffer.isView(v)) return new Uint8Array(v.buffer, v.byteOffset, v.byteLength);
  if (Array.isArray(v)) return Uint8Array.from(v);
  if (typeof v === "string") return new TextEncoder().encode(v);
  return null;
}

export async function sha256hex(str) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}

/** bytes (Uint8Array) or null. Never throws: a store problem must not break the feature. */
export async function storeGet(env, k) {
  const D = env && env.DB;
  if (!D) return null;
  try {
    const row = await withTable(D, () => D.prepare(`SELECT body FROM store WHERE k = ?1`).bind(k).first());
    return row ? toBytes(row.body) : null;
  } catch { return null; }
}

/** Saves once; a second writer for the same key is ignored (first one wins, both are identical anyway). */
export async function storePut(env, k, kind, bytes) {
  const D = env && env.DB;
  if (!D || !bytes) return false;
  try {
    await withTable(D, () => D.prepare(
      `INSERT INTO store (k, kind, body, created_at) VALUES (?1, ?2, ?3, ?4) ON CONFLICT (k) DO NOTHING`
    ).bind(k, kind, bytes, new Date().toISOString()).run());
    return true;
  } catch { return false; }
}

export const storeGetJson = async (env, k) => {
  const b = await storeGet(env, k);
  if (!b) return null;
  try { return JSON.parse(new TextDecoder().decode(b)); } catch { return null; }
};
export const storePutJson = (env, k, kind, obj) => storePut(env, k, kind, new TextEncoder().encode(JSON.stringify(obj)));
