// Verify a Firebase ID token (RS256) with Google's public keys, using only Web Crypto (no SDK).
import { fromBase64url } from "../../core/crypto/encoding.ts";
import type { SignedInUser, VerifyToken } from "./user.ts";

const JWKS_URL = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
type Jwk = JsonWebKey & { kid: string };
let cache: { keys: Jwk[] | null; exp: number } = { keys: null, exp: 0 };

async function googleKeys(): Promise<Jwk[]> {
  if (cache.keys && Date.now() < cache.exp) return cache.keys;
  const r = await fetch(JWKS_URL);
  if (!r.ok) throw new Error("jwks fetch failed");
  const maxAge = Number(/max-age=(\d+)/.exec(r.headers.get("cache-control") ?? "")?.[1] ?? 3600);
  const { keys } = await r.json() as { keys: Jwk[] };
  cache = { keys, exp: Date.now() + maxAge * 1000 };
  return keys;
}
interface Claims { aud?: string; iss?: string; exp?: number; iat?: number; sub?: string; email?: string; name?: string; email_verified?: boolean }
const part = <T>(s: string): T => JSON.parse(new TextDecoder().decode(fromBase64url(s))) as T;

function checkClaims(p: Claims, projectId: string): string {
  const now = Math.floor(Date.now() / 1000);
  if (p.aud !== projectId || p.iss !== "https://securetoken.google.com/" + projectId) throw new Error("wrong project");
  if (!((p.exp ?? 0) > now) || (p.iat ?? 0) > now + 300 || !p.sub) throw new Error("expired or invalid");
  return p.sub;
}

export const firebaseVerifier = (projectId: string): VerifyToken => async (token): Promise<SignedInUser> => {
  const [head, body, signature] = token.split(".");
  if (!head || !body || !signature) throw new Error("malformed token");
  const header = part<{ alg?: string; kid?: string }>(head), claims = part<Claims>(body);
  if (header.alg !== "RS256") throw new Error("bad alg");
  const jwk = (await googleKeys()).find(k => k.kid === header.kid);
  if (!jwk) throw new Error("unknown key");
  const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("jwk", jwk, algorithm, false, ["verify"]);
  const signed = new TextEncoder().encode(`${head}.${body}`);
  if (!await crypto.subtle.verify(algorithm.name, key, fromBase64url(signature), signed)) throw new Error("bad signature");
  const uid = checkClaims(claims, projectId);
  return { uid, email: claims.email ?? null, name: claims.name ?? null, emailVerified: claims.email_verified === true };
};
