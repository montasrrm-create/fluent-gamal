// What learners read. Pro bodies never leave the server for free users or guests.
import { HttpError, notFound } from "../../core/http/errors.ts";
import { normalizeContent, normalizeText } from "../authoring/index.ts";
import type { SignedInUser } from "../identity/index.ts";
import type { SubscriptionsService } from "../subscriptions/index.ts";
import { skillOf, type TracksService } from "../tracks/index.ts";
import type { ContentRepository } from "./content.repository.ts";

export interface Reader { user: () => Promise<SignedInUser | null>; isAdmin: boolean }

export const readingService = (repo: ContentRepository, tracks: TracksService, subscriptions: SubscriptionsService) => ({
  /** published items + the created tracks that have one, whatever its kind (built-in tracks live in the client) */
  async catalog() {
    const items = (await repo.catalog()).map(i => ({ ...i, title: normalizeText(i.title).text }));
    const used = new Set(items.map(i => i.track));
    return { items, tracks: (await tracks.book()).created.filter(t => used.has(t.id)).map(({ id, name, desc, icon, color, sort, metadata }) => ({ id, name, desc, icon, color, sort, skill: skillOf(metadata) })) };
  },
  /** a published item as learners get it, whatever its plan: for the server's own use, never for an answer */
  async published(id: string): Promise<{ kind: string; data: unknown } | null> {
    const row = await repo.get(id);
    return row?.status === "published" ? { kind: row.kind, data: normalizeContent(JSON.parse(row.data) as unknown).data } : null;
  },
  /** @returns the item, and whether everyone may cache it */
  async item(id: string, reader: Reader): Promise<{ body: unknown; isPublic: boolean }> {
    const row = await repo.get(id);
    if (!row || (row.status !== "published" && !reader.isAdmin)) throw notFound("No published item with this id.");
    const body = { id: row.id, kind: row.kind, tier: row.tier, status: row.status, data: normalizeContent(JSON.parse(row.data) as unknown).data };
    if (reader.isAdmin) return { body, isPublic: false };
    if (row.tier === "free") return { body, isPublic: true };
    const user = await reader.user();
    if (!user) throw new HttpError(401, "sign_in", { tier: "pro", reason: "This item is on the Pro plan. Sign in first." });
    if ((await subscriptions.planOf(user)).plan !== "pro") throw new HttpError(402, "pro_required", { tier: "pro", reason: "This item is on the Pro plan." });
    return { body, isPublic: false };
  },
});
export type ReadingService = ReturnType<typeof readingService>;
