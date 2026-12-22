// The AI companies the server can use, chosen by the AI_PROVIDER variable.
import type { Env } from "../env.ts";
import { cloudflareAi } from "./cloudflare.ts";
import type { AiProvider } from "./ports.ts";

const PROVIDERS: Record<string, (env: Env) => AiProvider> = {
  cloudflare: env => cloudflareAi(env.AI ?? null, { textModel: env.CHECK_MODEL }),
};

export function aiProvider(env: Env): AiProvider {
  const name = env.AI_PROVIDER || "cloudflare";
  const make = PROVIDERS[name];
  if (!make) throw new Error(`Unknown AI_PROVIDER "${name}". Known: ${Object.keys(PROVIDERS).join(", ")}`);
  return make(env);
}
