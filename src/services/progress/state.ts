// The saved progress, in the shape kept under localStorage "fluent_v1" since the first version (never change a key).
// Every field falls back on its own: one broken field never wipes the rest, and fields this file does not know
// (added by the old app or a later version) survive a read → write round trip untouched.
import { z } from "zod";

export const STORAGE_KEY = "fluent_v1";

/** a map where a broken entry is dropped alone (the old code could not use it either), never the whole map */
function tolerantRecord<T extends z.ZodType>(entry: T) {
  return z.record(z.string(), z.unknown()).catch({}).transform(raw => {
    const out: Record<string, z.output<T>> = {};
    for (const [k, v] of Object.entries(raw)) {
      const p = entry.safeParse(v);
      if (p.success) out[k] = p.data;
    }
    return out;
  });
}

const optNum = z.number().optional().catch(undefined);
const optStr = z.string().optional().catch(undefined);

/** S.done[id]: finished lesson. The old code only checks truthiness, so `true` (very old saves) still counts as done */
const DoneEntry = z.union([z.looseObject({ date: optStr, xp: optNum }), z.literal(true)]);
/** S.srs[word]: {ar, ex, box, due:"YYYY-MM-DD", at?} */
const SrsEntry = z.looseObject({ box: optNum, due: optStr, at: optNum });
/** S.gram[unit]: {b:{index: best}, rounds, best} */
const GramEntry = z.looseObject({ b: z.record(z.string(), z.number()).optional().catch(undefined), rounds: optNum, best: optNum });
/** S.mist[key]: {t, q, opts, a, ..., ok, at, skip?} or {gone:1, at} once cleared */
const MistEntry = z.looseObject({ t: optStr, ok: optNum, at: optNum, gone: optNum, skip: optNum });
/** S.profile / S.cur: last edit wins on merge (`at` in ms) */
const Stamped = z.looseObject({ at: optNum });

const optList = z.array(z.string()).optional().catch(undefined);
/** S.prac[type], see practice.ts */
const PracEntry = z.looseObject({ at: optNum, n: optNum, s: optList, q: optList, i: optNum, r: optNum, p: optNum, c: optStr, rd: optNum });

/** one answer in a lab: v = the answer, n = tries, s = score 0..100, k = its skill, c = v was checked, end = settled, r = the answer was shown */
const LabAnswer = z.looseObject({ v: z.union([z.string(), z.array(z.string()), z.array(z.number().nullable())]), n: z.number(), s: z.number(), k: z.string(), at: z.number(), c: optNum, end: optNum, r: optNum });
/** S.lab[id], see lab.ts: run = which time it is being solved, step = where they stopped */
const LabEntry = z.looseObject({ at: z.number().catch(0), run: z.number().catch(1), step: z.number().catch(0), a: tolerantRecord(LabAnswer), done: optStr, best: optNum });

const StateSchema = z.looseObject({
  xp: z.number().catch(0),
  done: tolerantRecord(DoneEntry),
  streak: z.object({ last: z.string().nullable().catch(null), count: z.number().catch(0) }).catch({ last: null, count: 0 }),
  daily: z.object({ date: z.string().nullable().catch(null), xp: z.number().catch(0) }).catch({ date: null, xp: 0 }),
  srs: tolerantRecord(SrsEntry),
  missions: tolerantRecord(z.string()),
  goal: z.number().catch(50),
  mist: tolerantRecord(MistEntry),
  cel: tolerantRecord(z.string()),
  gram: tolerantRecord(GramEntry).optional(),
  profile: Stamped.nullable().optional().catch(undefined),
  cur: Stamped.nullable().optional().catch(undefined),
  sound: z.boolean().optional().catch(undefined),
  /** the voice speed chosen in the profile (services/audio/speed.ts) */
  speed: z.enum(["calm", "normal", "native"]).optional().catch(undefined),
  /** when the goal, the speed or the sounds were last changed: the newest choice wins between devices */
  setAt: optNum,
  /** lessons and units opened from outside the chosen tracks (services/path/scope.ts) */
  own: tolerantRecord(z.number()).optional(),
  /** finished articles: id → "YYYY-MM-DD" */
  read: tolerantRecord(z.string()).optional(),
  /** «تطبيق عملي»: every answer, so leaving in the middle loses nothing */
  lab: tolerantRecord(LabEntry).optional(),
  /** «اتمرّن على نوع واحد», per type */
  prac: tolerantRecord(PracEntry).optional(),
  lvlSeen: optNum,
  ptsSeen: optNum,
  goalHit: optStr,
});

export type State = z.output<typeof StateSchema>;
export type DoneEntry = z.output<typeof DoneEntry>;
export type MistEntry = z.output<typeof MistEntry>;
export type PracEntry = z.output<typeof PracEntry>;
export type LabAnswer = z.output<typeof LabAnswer>;
export type LabEntry = z.output<typeof LabEntry>;

/** a learner who never practised: the same defaults the old app starts from */
export function emptyState(): State {
  return { xp: 0, done: {}, streak: { last: null, count: 0 }, daily: { date: null, xp: 0 }, srs: {}, missions: {}, goal: 50, mist: {}, cel: {} };
}

/** whatever was saved (or nothing) → a usable State; never throws */
export function parseState(raw: unknown): State {
  const base: Record<string, unknown> = { ...emptyState() };
  if (raw && typeof raw === "object" && !Array.isArray(raw)) Object.assign(base, raw);
  const p = StateSchema.safeParse(base);
  return p.success ? p.data : emptyState();
}
