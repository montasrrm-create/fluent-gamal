// Workers AI failures, told apart so the app can say what really happened:
// "ai_quota" = the account's AI allowance ran out (free plan: 10,000 neurons a day, resets 00:00 UTC) — nothing the
// learner can fix and retrying now will not help; anything else = a passing AI/model error worth one retry.
export const isQuota = e => /\b4006\b|daily free allocation|neurons|quota|rate limit|\b429\b/i.test(String(e && (e.message || e) || ""));
