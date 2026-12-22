import { HttpError } from "../../core/http/errors.ts";
import { mergeState, type ProgressState } from "./merge.ts";
import type { ProgressRepository } from "./progress.repository.ts";

export const MAX_PROGRESS = 512 * 1024;
const tooLarge = () => new HttpError(413, "too_large");

function parseOrNull(json: string): ProgressState | null {
  try { const o: unknown = JSON.parse(json); return o && typeof o === "object" ? o as ProgressState : null; } catch { return null; }
}

export const progressService = (repo: ProgressRepository) => ({
  async load(uid: string): Promise<{ data: unknown; updated_at: string | null }> {
    const row = await repo.get(uid);
    return { data: row ? JSON.parse(row.data) as unknown : null, updated_at: row ? row.updated_at : null };
  },
  /** merges with what the account already has: another device may have saved since this one loaded */
  async save(uid: string, incoming: ProgressState): Promise<void> {
    const row = await repo.get(uid);
    const saved = row ? parseOrNull(row.data) : null;
    const json = JSON.stringify(saved ? mergeState(incoming, saved) : incoming);
    if (json.length > MAX_PROGRESS) throw tooLarge();
    await repo.save(uid, json);
  },
});
export type ProgressService = ReturnType<typeof progressService>;
