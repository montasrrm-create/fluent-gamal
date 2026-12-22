// One step (or question type) of a lesson. Everything the server knows about it lives in its own file in steps/.
import type { JsonObject } from "../../core/http/request.ts";
import type { Report } from "./report.ts";

export interface LessonStep {
  /** the field in the lesson object */
  key: string;
  required?: true;
  /** pushes every problem into the report; `lesson` is there for steps that depend on another one */
  check(value: unknown, report: Report, lesson: JsonObject): void;
  /** the line(s) of the authoring guide about this step */
  guide: string;
  /** a correct value, shown next to an error about it */
  shape: unknown;
  /** JSON schema shown in the upload tool */
  schema: JsonObject;
  /** an entry sent as an object instead of the list form → the list form; null = not certain, leave it */
  fromObject?(row: JsonObject): unknown[] | null;
}
export const example = (shape: unknown): string => "e.g. " + JSON.stringify(shape);
export const listSchema = (description: string): JsonObject => ({ type: "array", description, items: {} });
export const textSchema = (description: string): JsonObject => ({ type: "string", description });
export const objectSchema = (description: string): JsonObject => ({ type: "object", description });
