// The `pg` driver behind PgConnection. Only Node hosts load this file (core/db/connect.ts).
import pg from "pg";
import { PG_PARSERS, type PgConnection, type PgQuery } from "./postgres.ts";

const types = {
  getTypeParser: ((id: number, format?: "text" | "binary") =>
    PG_PARSERS[id] ?? pg.types.getTypeParser(id, format)) as typeof pg.types.getTypeParser,
};
const through = (client: pg.Pool | pg.PoolClient): PgQuery => (sql, args) => client.query(sql, args);

export function pgConnection(url: string, max = 10): PgConnection & { close(): Promise<void> } {
  const pool = new pg.Pool({ connectionString: url, max, connectionTimeoutMillis: 15_000, idleTimeoutMillis: 30_000, types });
  // an idle connection the server dropped must not stop the process; the pool opens a new one
  pool.on("error", e => console.error("postgres:", e.message));
  return {
    query: through(pool),
    async transaction(work) {
      const client = await pool.connect();
      let broken = false;
      try {
        await client.query("BEGIN");
        await work(through(client));
        await client.query("COMMIT");
      } catch (e) {
        await client.query("ROLLBACK").catch(() => { broken = true; });
        throw e;
      } finally { client.release(broken); }
    },
    close: () => pool.end(),
  };
}
