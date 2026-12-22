// Tables that create themselves on first use, so a deploy never waits for somebody to run a migration.
import type { Database } from "./database.ts";

/** runs `work`; when its table does not exist yet, creates it and runs `work` again */
export async function withTable<T>(db: Database, create: string[], work: () => Promise<T>): Promise<T> {
  try { return await work(); }
  catch (e) {
    if (!db.isMissingTable(e)) throw e;
    // another process may be creating it at this moment; if it really failed, `work` says so again
    for (const sql of create) await db.run(sql).catch(() => undefined);
    return work();
  }
}
