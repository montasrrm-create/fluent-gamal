// Verify a Firebase ID token (RS256) with Google's public keys, using only Web Crypto (no SDK, no build step).
const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
let cache = { keys: null, exp: 0 };

async function googleKeys() {
  if (cache.keys && Date.now() < cache.exp) return cache.keys;
  const r = await fetch(JWKS_URL);
  if (!r.ok) throw new Error("jwks fetch failed");
  const maxAge = +((/max-age=(\d+)/.exec(r.headers.get("cache-control") || "") || [])[1] || 3600);
  cache = { keys: (await r.json()).keys, exp: Date.now() + maxAge * 1000 };
  return cache.keys;
}
const b64u = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), c => c.charCodeAt(0));
const part = s => JSON.parse(new TextDecoder().decode(b64u(s)));

/** @returns {{uid:string,email:string|null,name:string|null,emailVerified:boolean}} or throws */
export async function verifyFirebaseToken(token, projectId) {
  const [h, p, s] = (token || "").split(".");
  if (!h || !p || !s) throw new Error("malformed token");
  const header = part(h), payload = part(p);
  if (header.alg !== "RS256") throw new Error("bad alg");
  const jwk = (await googleKeys()).find(k => k.kid === header.kid);
  if (!jwk) throw new Error("unknown key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(s), new TextEncoder().encode(h + "." + p));
  const now = Math.floor(Date.now() / 1000);
  if (!ok) throw new Error("bad signature");
  if (payload.aud !== projectId || payload.iss !== "https://securetoken.google.com/" + projectId) throw new Error("wrong project");
  if (!(payload.exp > now) || payload.iat > now + 300 || !payload.sub) throw new Error("expired or invalid");
  return { uid: payload.sub, email: payload.email || null, name: payload.name || null, emailVerified: payload.email_verified === true };
}
