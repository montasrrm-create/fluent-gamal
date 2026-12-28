// Does a new subject overlap with what exists? Shared words and shared concepts (Arabic ↔ English, concepts.ts), not real
// meaning. Warning only. Pure.
import { CONCEPTS } from "./concepts.ts";

export interface KnownTrack { id: string; name: string; skill?: string | null; desc: string; builtin?: boolean; titles: string[] }
export interface KnownItem { id: string; track: string; title: string; status: string }

/** words that say nothing about the subject */
const STOP = new Set(("a an the and or of for to in on at with by from is are be your you my our their how what why who can cant dont " +
  "english lesson lessons unit units track course learn learning learner learners practice practise improve better basic basics beginner beginners level people " +
  "اللي ده دي دول في على من عن مع ال و او أو الى إلى لـ ب ك درس دروس وحدة قسم مسار انجليزي إنجليزي الانجليزي الإنجليزي بالانجليزي ليه ازاي يعني مش " +
  "يوم اليوم ايام ليلة ليلة صبح مرة اول اخر قبل بعد لما كل حد مين فين امتى حكاية قصة واحد واحدة حاجة سبت جمعة الجمعة خميس اتنين تلات اربع " +
  "day days night morning time first last story new one get got friday saturday sunday monday tuesday wednesday thursday").split(" "));

/** the same text in one spelling: no harakat, one alef, one ya, one ha */
export const fold = (s: string): string => s.toLowerCase()
  .replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/[^a-z0-9\u0600-\u06FF\s]/g, " ").replace(/[،؛؟٪]/g, " ").replace(/\s+/g, " ").trim();
const STOPPED = new Set([...STOP].map(fold));
const CONCEPT_OF = new Map(CONCEPTS.flatMap((group, i) => group.map(phrase => [fold(phrase), `c${i}`] as const)));
const PHRASES = [...CONCEPT_OF].filter(([p]) => p.includes(" ")).sort((a, b) => b[0].length - a[0].length);
const label = (token: string): string => /^c\d+$/.test(token) ? CONCEPTS[Number(token.slice(1))]?.[0] ?? token : token;

/** an Arabic word also without «و، ب، ال…» in front and «ك، ي، ها» behind: «ولسانك» is «لسان» */
function forms(w: string): string[] {
  if (/^[a-z0-9]+$/.test(w)) return [w];
  const bare = [w, w.replace(/^(وال|بال|فال|كال|لل|ال|و|ف|ب|ل|ه)/, "")];
  return [...bare, ...bare.map(x => x.replace(/(كم|هم|ها|ك|ي|ه)$/, ""))].filter(x => x.length > 2);
}
const conceptOf = (w: string): string | undefined => forms(w).map(f => CONCEPT_OF.get(f)).find(Boolean);
const stem = (w: string): string => /^[a-z]+$/.test(w) ? w.replace(/(ing|es|s)$/, "") : w.replace(/^ال/, "");

/** concept tokens + plain word tokens of a text */
export function terms(text: string): Set<string> {
  let t = ` ${fold(text)} `;
  const out = new Set<string>();
  for (const [phrase, concept] of PHRASES) {
    const at = new RegExp(` [وبل]?${phrase}(?= )`, "g");          // «وكلام الشارع» is the same phrase
    if (at.test(t)) { out.add(concept); t = t.replace(at, " "); }
  }
  for (const w of t.split(" ")) {
    const concept = w && !STOPPED.has(w) ? conceptOf(w) : undefined;
    if (concept) out.add(concept);
    else if (w.length >= 3 && !forms(w).some(f => STOPPED.has(f))) out.add(stem(w));   // «والجمعة» is as empty as «جمعة»
  }
  return out;
}
/** shared terms / the smaller set, 0..1 */
function overlap(a: Set<string>, b: Set<string>): { score: number; shared: string[] } {
  const shared = [...a].filter(x => b.has(x));
  return { score: a.size && b.size ? shared.length / Math.min(a.size, b.size) : 0, shared };
}
const round = (n: number) => Number(n.toFixed(2));
const byScore = (a: { score: number }, b: { score: number }) => b.score - a.score;
const concepts = (s: Set<string>) => new Set([...s].filter(x => /^c\d+$/.test(x)));

/** the track's own name says the subject; one word met only in its description or lesson titles is a weak sign */
function likeTrack(q: Set<string>, t: KnownTrack) {
  const named = terms(`${t.id} ${t.name} ${t.skill ?? ""}`), own = overlap(q, named), idea = overlap(concepts(q), named);
  const desc = overlap(q, terms(t.desc)), inner = overlap(q, terms(t.titles.join(" ")));
  const weak = (o: { score: number; shared: string[] }) => o.score * (o.shared.length > 1 ? 0.9 : 0.5), inside = weak(inner) * 0.9;
  const best = Math.max(own.score, idea.score * 0.9, weak(desc)), score = Math.max(best, inside);
  const shared = [...new Set([own, idea, desc, inner].flatMap(o => o.shared))].map(label);
  return score >= 0.34 && shared.length ? [{ id: t.id, name: t.name, builtin: !!t.builtin, score: round(score),
    why: `shares: ${shared.join(", ")}${best < inside ? " (found in lesson titles inside this track)" : ""}` }] : [];
}
function likeItem(q: Set<string>, it: KnownItem) {
  const { score, shared } = overlap(q, terms(it.title));
  return score >= 0.5 && shared.length ? [{ ...it, score: round(score), why: `shares: ${shared.map(label).join(", ")}` }] : [];
}
/** at most `max` of each track, so that one big track does not hide the others */
function perTrack<T extends { track: string }>(list: T[], max: number): T[] {
  const seen = new Map<string, number>();
  return list.filter(i => { const n = (seen.get(i.track) ?? 0) + 1; seen.set(i.track, n); return n <= max; });
}
export function similarity(topic: string, known: { tracks: KnownTrack[]; items: KnownItem[] }) {
  const q = terms(topic);
  const similar_tracks = known.tracks.flatMap(t => likeTrack(q, t)).sort(byScore).slice(0, 5);
  // on a tie the owner's own uploads come before the built-in items: they are what a new upload would repeat
  const ranked = known.items.flatMap(i => likeItem(q, i)).sort((a, b) => byScore(a, b) || Number(a.status === "built-in") - Number(b.status === "built-in"));
  const similar_items = perTrack(ranked, 2).slice(0, 8), first = similar_tracks[0];
  return {
    similar: similar_tracks.length > 0 || similar_items.length > 0, heuristic: "shared words and Arabic/English synonyms, not real meaning: similar:false proves nothing. Judge tracks by meaning yourself",
    similar_tracks, similar_items,
    suggestions: first ? ["Tell the owner about the overlap, then do what was asked: a new subject still gets its own track.",
      `If the owner wants to link or merge with "${first.name}" (${first.id}), that is their call: use move_content for existing items.`] : [],
  };
}
