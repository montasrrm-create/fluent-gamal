// AI models behind one small port. Another provider (Claude, OpenAI, Gemini) = another function with this shape.
export type RunModel = (model: string, input: Record<string, unknown>) => Promise<unknown>;
/** what a feature needs to know: enabled=false means the owner switched learner AI off; run=null means no provider */
export interface Ai { enabled: boolean; run: RunModel | null }

/** the provider's allowance ran out: nothing the learner can fix, and retrying now will not help */
export const isQuota = (e: unknown): boolean =>
  /\b4006\b|daily free allocation|neurons|quota|rate limit|\b429\b/i.test(String((e as Error | null)?.message ?? e ?? ""));
