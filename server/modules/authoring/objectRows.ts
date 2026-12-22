// Weak models send {en, ar} where the format is ["en", "ar"]. These helpers read such rows, only when every field is understood.
import type { JsonObject } from "../../core/http/request.ts";

export const EN = ["en", "english", "word"], AR = ["ar", "arabic", "meaning"], EXAMPLE = ["ex", "example", "sentence"], WHY = ["why", "explanation", "reason", "tip"];
export const pick = (o: JsonObject, keys: string[]): unknown => o[keys.find(k => o[k] !== undefined) ?? ""];
export const only = (o: JsonObject, keys: string[]): boolean => Object.keys(o).every(k => keys.includes(k));
/** each column = the names its value may have; null when the row has a field nobody understands */
export const columns = (...names: string[][]) => (row: JsonObject): unknown[] | null =>
  only(row, names.flat()) ? names.map(n => pick(row, n)) : null;
