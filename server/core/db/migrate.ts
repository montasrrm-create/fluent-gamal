// Schema files → the statements one batch runs. All of them are "IF NOT EXISTS", so running them again is safe.
import type { SqlStatement } from "./database.ts";
import { splitStatements } from "./sqlText.ts";

export const migrationStatements = (files: string[]): SqlStatement[] =>
  files.flatMap(splitStatements).map(sql => ({ sql, args: [] }));
