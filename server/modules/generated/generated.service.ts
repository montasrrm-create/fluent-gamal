// Never throws: a problem in the store must not break the feature that uses it.
import type { GeneratedRepository } from "./generated.repository.ts";

export const generatedService = (repo: GeneratedRepository | null) => {
  const get = async (key: string): Promise<Uint8Array | null> => {
    try { return await repo?.get(key) ?? null; } catch { return null; }
  };
  const put = async (key: string, kind: string, body: Uint8Array | null): Promise<boolean> => {
    if (!repo || !body) return false;
    try { await repo.add(key, kind, body); return true; } catch { return false; }
  };
  return {
    get, put,
    /** which of these keys are stored (unlike the rest this one throws: "nothing is stored" must never be a guess) */
    which: async (keys: string[]): Promise<Set<string>> => new Set(repo ? await repo.which(keys) : []),
    async getJson(key: string): Promise<unknown> {
      const bytes = await get(key);
      if (!bytes) return null;
      try { return JSON.parse(new TextDecoder().decode(bytes)) as unknown; } catch { return null; }
    },
    putJson: (key: string, kind: string, value: unknown) => put(key, kind, new TextEncoder().encode(JSON.stringify(value))),
  };
};
export type GeneratedService = ReturnType<typeof generatedService>;
