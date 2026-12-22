// Verify a signed token (JWT, RS256) with its issuer's public keys, using only Web Crypto (no SDK).
import { fromBase64url } from "./encoding.ts";

type Jwk = JsonWebKey & { kid: string };
export interface Claims { aud?: string; iss?: string; exp?: number; iat?: number; sub?: string; [name: string]: unknown }
const kept = new Map<string, { keys: Jwk[]; until: number }>();

async function publicKeys(url: string): Promise<Jwk[]> {
  const known = kept.get(url);
  if (known && Date.now() < known.until) return known.keys;
  const r = await fetch(url);
  if (!r.ok) throw new Error("jwks fetch failed");
  const maxAge = Number(/max-age=(\d+)/.exec(r.headers.get("cache-control") ?? "")?.[1] ?? 3600);
  const { keys } = await r.json() as { keys: Jwk[] };
  kept.set(url, { keys, until: Date.now() + maxAge * 1000 });
  return keys;
}
const part = <T>(s: string): T => JSON.parse(new TextDecoder().decode(fromBase64url(s))) as T;

function checkClaims(p: Claims, issuer: string, audience: string): void {
  const now = Math.floor(Date.now() / 1000);
  if (p.aud !== audience || p.iss !== issuer) throw new Error("wrong project");
  if (!((p.exp ?? 0) > now) || (p.iat ?? 0) > now + 300 || !p.sub) throw new Error("expired or invalid");
}

/** the token's claims; throws unless the issuer signed it, for this audience, and it is still valid */
export async function verifiedClaims(token: string, by: { keys: string; issuer: string; audience: string }): Promise<Claims & { sub: string }> {
  const [head, body, signature] = token.split(".");
  if (!head || !body || !signature) throw new Error("malformed token");
  const header = part<{ alg?: string; kid?: string }>(head), claims = part<Claims>(body);
  if (header.alg !== "RS256") throw new Error("bad alg");
  checkClaims(claims, by.issuer, by.audience);                        // before asking for keys: a wrong token costs nothing
  const jwk = (await publicKeys(by.keys)).find(k => k.kid === header.kid);
  if (!jwk) throw new Error("unknown key");
  const algorithm = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" };
  const key = await crypto.subtle.importKey("jwk", jwk, algorithm, false, ["verify"]);
  const signed = new TextEncoder().encode(`${head}.${body}`);
  if (!await crypto.subtle.verify(algorithm.name, key, fromBase64url(signature), signed)) throw new Error("bad signature");
  return claims as Claims & { sub: string };
}
