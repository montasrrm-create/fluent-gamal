// The learner behind a Firebase ID token (Google signs it).
import { verifiedClaims } from "../../core/crypto/jwt.ts";
import type { SignedInUser, VerifyToken } from "./user.ts";

const KEYS = "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";
const text = (v: unknown): string | null => typeof v === "string" ? v : null;

export const firebaseVerifier = (projectId: string): VerifyToken => async (token): Promise<SignedInUser> => {
  const c = await verifiedClaims(token, { keys: KEYS, issuer: "https://securetoken.google.com/" + projectId, audience: projectId });
  return { uid: c.sub, email: text(c["email"]), name: text(c["name"]), emailVerified: c["email_verified"] === true };
};
