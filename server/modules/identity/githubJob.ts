// Our own GitHub Actions job, recognised by the short-lived token GitHub signs for it (OIDC): no secret is stored anywhere.
// Only the named workflow file, of our repository, on the branch the site is published from.
import { verifiedClaims } from "../../core/crypto/jwt.ts";

const ISSUER = "https://token.actions.githubusercontent.com";
export interface JobName { repository: string; workflow: string; branch: string; audience: string }
/** is this token from our job? never throws */
export type VerifyJob = (token: string) => Promise<boolean>;

export const githubJobVerifier = ({ repository, workflow, branch, audience }: JobName): VerifyJob => async token => {
  try {
    const c = await verifiedClaims(token, { keys: `${ISSUER}/.well-known/jwks`, issuer: ISSUER, audience });
    return c["repository"] === repository && c["ref"] === `refs/heads/${branch}`
      && c["workflow_ref"] === `${repository}/.github/workflows/${workflow}@refs/heads/${branch}`;
  } catch { return false; }
};
