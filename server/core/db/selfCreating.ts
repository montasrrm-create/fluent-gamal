// Tables that create themselves on first use, so a deploy never waits for somebody to run a migration.
import type { Database } from "./database.ts";

/** runs `work`; when its table does not exist yet, creates it and runs `work` again */
export async function withTable<T>(db: Database, create: string[], work: () => Promise<T>): Promise<T> {
  try { return await work(); }
  catch (e) {
    if (!/no such table/i.test(String((e as Error | null)?.message))) throw e;
    for (const sql of create) await db.run(sql);
    return work();
  }
}
