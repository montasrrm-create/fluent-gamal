// A lesson is a list of steps. Every step is { type, data }; the data shape belongs to the step's type and is
// checked by that type's own schema (src/exercises/<type>/schema.ts, collected in exercises/schemas.gen.ts).
import { z } from "zod";

export const StepType = z.string().regex(/^[a-z][a-z0-9-]*$/, "a step type is lowercase letters, digits and dashes");

export const RawStep = z.object({
  type: StepType,
  data: z.unknown(),
}).strict();
export type RawStep = z.infer<typeof RawStep>;
