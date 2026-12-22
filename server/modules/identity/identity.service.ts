import { sha256hex } from "../../core/crypto/encoding.ts";
import { unauthorized } from "../../core/http/errors.ts";
import type { VerifyJob } from "./githubJob.ts";
import type { IdentityRepository } from "./identity.repository.ts";
import type { SignedInUser, VerifyToken } from "./user.ts";

export const identityService = (repo: IdentityRepository, verify: VerifyToken, isOurJob: VerifyJob) => ({
  /** our own GitHub job, by the token GitHub signs for it */
  isOurJob,
  /** the signed-in user, or 401 */
  async requireUser(token: string): Promise<SignedInUser> {
    try { return await verify(token); } catch { throw unauthorized(); }
  },
  /** the signed-in user, or null for a guest or a bad token */
  async userOrNull(token: string): Promise<SignedInUser | null> {
    if (!token) return null;
    try { return await verify(token); } catch { return null; }
  },
  recordVisit: (u: SignedInUser) => repo.saveUser(u),
  async isAdminKey(key: string): Promise<boolean> {
    if (key.length < 20 || key.length > 200) return false;
    const hash = await sha256hex(key);
    if (!await repo.adminKey(hash)) return false;
    await repo.touchAdminKey(hash);
    return true;
  },
});
export type IdentityService = ReturnType<typeof identityService>;
