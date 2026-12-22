// The level test as pure state. It starts at A2; two right in a row go up a level, two wrong go down; it ends once
// the level is clear. Result = the highest level with at least 2 answers and 70% right, else A1.
import { LEVELS, type Level } from "@schema/level";
import type { PlacementItem } from "@schema/placement";
import { pickOne, type Rnd } from "@exercises/_core/random";

export const MIN = 12;
const MAX = 15, STEP = 2, EDGE = 3, ENOUGH = 2, PASS = 0.7, START: Level = "A2";

interface Answer { level: Level; right: boolean }
interface Move { from: Level; to: Level }
export interface Test { bank: PlacementItem[]; used: string[]; log: Answer[]; moves: Move[]; level: Level; run: number; item: PlacementItem | null }

/** same pair of levels bounced between twice */
function bounced(moves: Move[]): boolean {
  const seen: Record<string, number> = {};
  return moves.some((m, i) => {
    const before = moves[i - 1];
    if (before?.from !== m.to || before.to !== m.from) return false;
    const pair = [m.from, m.to].sort().join();
    seen[pair] = (seen[pair] ?? 0) + 1;
    return seen[pair] >= 2;
  });
}
/** three right in a row at the top level, or three wrong at the bottom */
const atEdge = (log: Answer[]): boolean => ([["B2", true], ["A1", false]] as const).some(([level, right]) => {
  const last = log.filter(a => a.level === level).slice(-EDGE);
  return last.length === EDGE && last.every(a => a.right === right);
});
const over = (t: Test): boolean => t.log.length >= MAX || (t.log.length >= MIN && t.run === 0) || bounced(t.moves) || atEdge(t.log);

/** the next question: this level (or the nearest one with questions left), another skill than the last one if possible */
function ask(t: Test, rnd: Rnd): Test {
  if (over(t)) return { ...t, item: null };
  const left = t.bank.filter(q => !t.used.includes(q.id)), far = (l: Level) => Math.abs(LEVELS.indexOf(l) - LEVELS.indexOf(t.level));
  const level = LEVELS.filter(l => left.some(q => q.level === l)).sort((a, b) => far(a) - far(b))[0];
  if (!level) return { ...t, item: null };
  const pool = left.filter(q => q.level === level), other = pool.filter(q => q.skill !== t.item?.skill);
  const item = pickOne(other.length ? other : pool, rnd) ?? null;
  return { ...t, level, item, used: item ? [...t.used, item.id] : t.used };
}

export const startTest = (bank: PlacementItem[], canListen: boolean, rnd: Rnd = Math.random): Test =>
  ask({ bank: bank.filter(q => canListen || q.skill !== "listening"), used: [], log: [], moves: [], level: START, run: 0, item: null }, rnd);

export function answerTest(t: Test, right: boolean, rnd: Rnd = Math.random): Test {
  const log = [...t.log, { level: t.level, right }];
  const run = right ? Math.max(0, t.run) + 1 : Math.min(0, t.run) - 1;
  const to = Math.abs(run) >= STEP ? LEVELS[LEVELS.indexOf(t.level) + Math.sign(run)] : undefined;
  return ask(to ? { ...t, log, run: 0, level: to, moves: [...t.moves, { from: t.level, to }] } : { ...t, log, run }, rnd);
}

export function testResult(t: Test): Level {
  const passed = LEVELS.filter(lv => {
    const at = t.log.filter(a => a.level === lv);
    return at.length >= ENOUGH && at.filter(a => a.right).length / at.length >= PASS;
  });
  return passed.at(-1) ?? "A1";
}
