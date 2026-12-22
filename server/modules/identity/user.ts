export interface SignedInUser { uid: string; email: string | null; name: string | null; emailVerified: boolean }
/** the user behind a token; throws when the token is not valid */
export type VerifyToken = (token: string) => Promise<SignedInUser>;
/** subscriptions are matched by email only when Google confirmed it */
export const verifiedEmail = (u: SignedInUser): string | null => u.emailVerified && u.email ? u.email.trim().toLowerCase() : null;
