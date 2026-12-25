// تطبيق عملي: its shape as the app reads it (loading: load.ts). The server checked it in full when it was uploaded
// (server/modules/authoring/lab.ts), so here only what would stop the screen is refused.
import { z } from "zod";
import { readable } from "@schema/tolerant";
import { arabic, english, plain, rich } from "@schema/text";
import { Level } from "@schema/level";
import type { ContentError } from "@services/content/content";
import { keyOf } from "./shared/key";
import { SKILLS, type Lab, type Skill } from "./shared/types";

export type { Lab, Skill, Step } from "./shared/types";

const text = (max: number) => plain(max), code = z.string().min(1);
const Choice = z.object({ type: z.literal("choice"), q: text(400), options: z.array(z.object({ text: text(300), right: z.boolean().optional(), why: rich() }).strict()).min(2) }).strict();
const Fields = z.object({ type: z.literal("fields"), q: text(400), hint: rich(), fields: z.array(z.object({
  label: text(200), accept: z.array(z.string()).min(1), why: rich(), wrong: z.array(z.object({ is: z.array(z.string()), why: rich() }).strict()).optional() }).strict()).min(1) }).strict();
const Match = z.object({ type: z.literal("match"), q: text(400), hint: rich(), pairs: z.array(z.object({ left: text(200), right: text(300), why: rich() }).strict()).min(2) }).strict();
const Order = z.object({ type: z.literal("order"), q: text(400), hint: rich(), items: z.array(text(300)).min(2), why: rich() }).strict();
const Write = z.object({ type: z.literal("write"), q: text(400), words: z.number(), model: english(2000), why: rich(),
  criteria: z.array(z.object({ name: arabic(160), need: z.array(z.array(z.string()).min(1)).min(1), tip: rich() }).strict()).min(1) }).strict();

const Link = z.object({ label: text(160), url: z.string().regex(/^https:\/\//) }).strict();
const Step = z.object({ skill: z.enum(SKILLS), title: text(120), lead: arabic(1200), links: z.array(Link).optional(), quote: english(400).optional(), code: code.optional(),
  lesson: z.string().optional(), questions: z.array(z.discriminatedUnion("type", [Choice, Fields, Match, Order, Write])).min(1) }).strict();
export const LabSchema = z.object({
  id: z.string().regex(/^[a-z][a-z0-9]*-lab[a-z0-9]+(?:-[a-z0-9]+)*$/, 'like "ai-lab01"'),
  ar: arabic(120), lvl: Level, min: z.number(), intro: arabic(600), task: z.object({ title: english(120), text: english(3000) }).strict(),
  words: z.array(z.object({ en: english(60), ar: arabic(120, 1) }).strict()).optional(), sources: z.array(Link).min(1), checked: z.string(), steps: z.array(Step).min(1),
}).strict();

export type LabLoaded = { ok: true; lab: Lab } | { ok: false; error: ContentError };
export const trackOf = (id: string): string => id.split("-")[0] ?? "";

export function readLab(raw: unknown): LabLoaded {
  const r = readable(LabSchema, raw);
  return r.ok ? { ok: true, lab: r.data } : { ok: false, error: "bad_data" };
}

export const SKILL_NAMES: Record<Skill, string> = { understand: "فهم المهمة", find: "إيجاد المعلومة", extract: "استخراج المتطلبات", code: "فهم الكود", decide: "القرار التقني", explain: "شرح النتيجة" };
/** a skill saved by a later version of the app shows as it is */
export const skillName = (skill: string): string => (SKILL_NAMES as Record<string, string>)[skill] ?? skill;

export const keysOf = (lab: Lab): string[] => lab.steps.flatMap(s => s.questions.map(keyOf));
