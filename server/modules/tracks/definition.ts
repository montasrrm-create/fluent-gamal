// What a track definition may contain. Pure.
import { isObject, type JsonObject } from "../../core/http/request.ts";
import { TRACK_ID } from "../authoring/index.ts";

/** lowercase letters/digits, no dash (lesson ids start with "<track>-p"); "g" is the grammar prefix */
export { TRACK_ID };   // shared with the app (src/schema/shared/ids.ts)
export interface TrackInput { id: string; name: string; desc?: string; icon?: string; color?: string; order?: number; metadata?: JsonObject; skill?: string }

/** the Bit Skill a learner earns by finishing a track: short, in English (it goes on their certificate). Kept in metadata.skill */
const SKILL = /^[A-Za-z0-9][A-Za-z0-9 &()/+,.'’:-]{2,59}$/;
const LATIN_NAME = /^[A-Za-z0-9][A-Za-z0-9 &()/+,.'’:-]{2,59}$/;
/** metadata with the skill in it: the one sent, else the one it had, else the track's name when that is English */
export function withSkill(metadata: JsonObject | null | undefined, skill: unknown, name: string): JsonObject | null {
  const kept = typeof metadata?.skill === "string" ? metadata.skill : undefined;
  const chosen = typeof skill === "string" ? skill.trim() : kept ?? (LATIN_NAME.test(name.trim()) ? name.trim() : undefined);
  return chosen ? { ...metadata, skill: chosen } : metadata ?? null;
}
export const skillOf = (metadata: JsonObject | null | undefined): string | undefined => typeof metadata?.skill === "string" ? metadata.skill : undefined;

const isPlain = (v: unknown, max: number): v is string => typeof v === "string" && v.length <= max && !/[<>]/.test(v);
const RULES: { field: string; ok: (v: unknown) => boolean; message: string }[] = [
  { field: "name", ok: v => isPlain(v, 80) && v.trim().length >= 2, message: "2-80 characters, plain text" },
  { field: "desc", ok: v => isPlain(v, 300), message: "plain text up to 300 characters" },
  { field: "icon", ok: v => typeof v === "string" && /^[a-z0-9-]{2,40}$/.test(v), message: "an icon name like puzzle (lowercase letters, digits, dashes)" },
  { field: "color", ok: v => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v), message: "#RRGGBB" },
  { field: "order", ok: v => Number.isInteger(v) && Math.abs(v as number) < 1e6, message: "an integer" },
  { field: "metadata", ok: v => isObject(v) && JSON.stringify(v).length <= 2000, message: "a JSON object up to 2000 characters" },
  { field: "skill", ok: v => typeof v === "string" && SKILL.test(v.trim()), message: 'the Bit Skill in ENGLISH, 3-60 characters, e.g. "Call Center English" (it is printed on the learner\'s certificate)' },
];
/** problems in the fields that were sent; a new track also needs its name */
export const fieldErrors = (a: JsonObject, isNew: boolean): string[] =>
  RULES.filter(r => (a[r.field] !== undefined || (isNew && r.field === "name")) && !r.ok(a[r.field])).map(r => `${r.field}: ${r.message}`);
