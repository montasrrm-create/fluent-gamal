// Which text to send: a bandit. Texts that bring people back win more often, recently seen ones are pushed down.
import type { Due } from "./schedule.ts";
import { GOODBYE, TEMPLATES, type Template } from "./templates.ts";

export interface TemplateStats { template: string; sent: number; wins: number }

export function pickTemplate(due: Due, stats: TemplateStats[], recent: string | null, random: () => number = Math.random): Template {
  if (due.kind === "goodbye") return GOODBYE;
  const pool = TEMPLATES.filter(t => (due.kind === "saver") === (t.group === "saver") && t.ok(due.moment));
  const seen = (recent ?? "").split(",").filter(Boolean);
  const weights = pool.map(t => {
    const s = stats.find(x => x.template === t.id) ?? { sent: 0, wins: 0 };
    const rate = (s.wins + 1) / (s.sent + 10);                  // prior ≈ 10% (typical reminder tap rate)
    const age = seen.indexOf(t.id);                             // 0 = sent last time
    return Math.exp((age >= 0 ? rate * (0.25 + 0.15 * age) : rate) / 0.15);
  });
  let r = random() * weights.reduce((a, b) => a + b, 0);
  const i = weights.findIndex(w => (r -= w) <= 0);
  return pool[i] ?? pool.at(-1) ?? GOODBYE;
}
/** the last 4 texts, newest first */
export const rememberTemplate = (recent: string | null, id: string): string =>
  [id, ...(recent ?? "").split(",").filter(x => x && x !== id)].slice(0, 4).join(",");
