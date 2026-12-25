// Pure: phrasal verbs whose parts were given separate meanings ("give" + "up"). The meaning of such a verb is not in its
// parts, so an article is refused until each one is a single unit. Only particles that are hardly ever a preposition count.
import { joined } from "./candidates.ts";
import { inflections } from "./inflect.ts";
import type { Analysis, Para } from "./types.ts";

const VERBS = ("back blow break bring burn call calm carry catch check cheer clean close come cool cross cut drop end fall figure fill find get give go " +
  "grow hand hang head hold keep kick knock lay let lie lock log look make mess miss move open pass pay pick point pull push put run send set " +
  "settle show shut sit slow sort speak speed split stand start stay step stick switch take talk tear throw track try turn wake walk warm wash " +
  "watch wear wipe work wrap write").split(" ");
const PARTICLES = new Set("up off out down away back".split(" "));
const OBJECT = new Set("it them him her me us you itself myself yourself himself herself".split(" "));
const BASE = new Map(VERBS.flatMap(v => inflections(v).map(form => [form, v] as const)));

/** the word at `i` is a unit of its own */
const alone = (p: Para, i: number): boolean => p.units[p.unitOf[i] ?? -1]?.tokens.length === 1;

/** verb → particle right after it, or after a short object ("turn it off") */
function brokenIn(p: Para): string[] {
  return p.tokens.flatMap((t, i) => {
    const verb = BASE.get(t.key), gap = OBJECT.has(p.tokens[i + 1]?.key ?? "") ? 1 : 0, last = p.tokens[i + 1 + gap];
    if (!verb || !last || !PARTICLES.has(last.key) || !alone(p, i) || !alone(p, i + 1 + gap)) return [];
    const together = p.tokens.slice(i, i + 1 + gap).every((x, k) => joined(p.text, x, p.tokens[i + k + 1] ?? last));
    return together ? [`${verb} ${last.key}`] : [];
  });
}
export const brokenPhrasalVerbs = (found: Analysis): string[] => [...new Set(found.paras.flatMap(brokenIn))];
