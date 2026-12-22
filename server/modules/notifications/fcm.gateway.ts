// Firebase Cloud Messaging (HTTP v1).
import { base64url, base64urlText, fromBase64 } from "../../core/crypto/encoding.ts";

export interface PushMessage { title: string; body: string; link: string; tag: string }
export type PushResult = "ok" | "gone" | "error";                  // gone = the token is dead, delete the device
export type SendPush = (token: string, message: PushMessage) => Promise<PushResult>;
interface ServiceAccount { client_email: string; private_key: string; project_id: string }

let cached: { token: string; exp: number } | null = null;

async function accessToken(sa: ServiceAccount): Promise<string> {
  if (cached && Date.now() < cached.exp - 60000) return cached.token;
  const iat = Math.floor(Date.now() / 1000);
  const claim = { iss: sa.client_email, scope: "https://www.googleapis.com/auth/firebase.messaging", aud: "https://oauth2.googleapis.com/token", iat, exp: iat + 3600 };
  const unsigned = `${base64urlText(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${base64urlText(JSON.stringify(claim))}`;
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", fromBase64(pem), { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${unsigned}.${base64url(new Uint8Array(signature))}` });
  const j = await r.json() as { access_token?: string; expires_in?: number };
  if (!j.access_token) throw new Error("google_token_failed");
  cached = { token: j.access_token, exp: Date.now() + (j.expires_in ?? 0) * 1000 };
  return cached.token;
}
const isDeadToken = (status: number, text: string) => status === 404 || /UNREGISTERED|registration-token-not-registered/.test(text)
  || (status === 400 && /INVALID_ARGUMENT/.test(text) && /token/i.test(text));

export const fcmSender = (serviceAccountJson: string): SendPush => async (token, { title, body, link, tag }) => {
  const sa = JSON.parse(serviceAccountJson) as ServiceAccount;
  const r = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
    method: "POST", headers: { authorization: `Bearer ${await accessToken(sa)}`, "content-type": "application/json" },
    body: JSON.stringify({ message: { token, data: { title, body, link, tag },
      webpush: { headers: { Urgency: "normal", TTL: "14400" }, fcm_options: { link } } } }) });
  if (r.ok) return "ok";
  const text = await r.text();
  if (isDeadToken(r.status, text)) return "gone";
  console.log("fcm error", r.status, text.slice(0, 300));
  return "error";
};
