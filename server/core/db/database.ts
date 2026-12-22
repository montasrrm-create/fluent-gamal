// The only door to the database. Repositories get a Database and write standard SQL with numbered placeholders
// (?1, ?2 …); which engine answers (D1 or PostgreSQL) is decided once, by container.ts or the host.
export type SqlValue = string | number | null | Uint8Array;
export interface SqlStatement { sql: string; args: SqlValue[] }

export interface Database {
  /** first row, or null */
  first<T>(sql: string, ...args: SqlValue[]): Promise<T | null>;
  all<T>(sql: string, ...args: SqlValue[]): Promise<T[]>;
  /** @returns how many rows changed */
  run(sql: string, ...args: SqlValue[]): Promise<number>;
  /** all or nothing, in one round trip */
  batch(list: SqlStatement[]): Promise<void>;
  /** did this error mean "that table is not there yet"? every engine words it differently */
  isMissingTable(error: unknown): boolean;
}
