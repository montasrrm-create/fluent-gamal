// Does a new subject overlap with what exists? Keyword/concept overlap, not meaning. Warning only. Pure.
import { CONCEPTS } from "./concepts.ts";

export interface KnownTrack { id: string; name: string; skill?: string | null; desc: string; builtin?: boolean; titles: string[] }
export interface KnownItem { id: string; track: string; title: string; status: string }

const STOP = new Set(("a an the and or of for to in on at with by from is are be your you my our english lesson lessons unit units track " +
  "اللي ده دي دول في على من عن مع ال و او أو الى إلى لـ ب ك درس دروس وحدة قسم مسار انجليزي إنجليزي الانجليزي الإنجليزي").split(" "));

const norm = (s: string): string => s.toLowerCase()
  .replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
  .replace(/[^a-z0-9\u0600-\u06FF\s]/g, " ").replace(/\s+/g, " ").trim();
const CONCEPT_OF = new Map(CONCEPTS.flatMap((group, i) => group.map(phrase => [norm(phrase), `c${i}`] as const)));
const label = (token: string): string => /^c\d+$/.test(token) ? CONCEPTS[Number(token.slice(1))]?.[0] ?? token : token;

/** concept tokens + plain word tokens of a text */
export function terms(text: string): Set<string> {
  let t = norm(text);
  const out = new Set<string>();
  for (const [phrase, concept] of CONCEPT_OF) if (phrase.includes(" ") && t.includes(phrase)) { out.add(concept); t = t.split(phrase).join(" "); }
  for (const w of t.split(" ")) {
    if (w.length < 3 || STOP.has(w)) continue;
    out.add(CONCEPT_OF.get(w) ?? (/^[a-z]+$/.test(w) ? w.replace(/(ing|es|s)$/, "") : w.replace(/^ال/, "")));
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

function likeTrack(q: Set<string>, t: KnownTrack) {
  const own = overlap(q, terms(`${t.name} ${t.skill ?? ""} ${t.desc}`)), inner = overlap(q, terms(t.titles.join(" "))), inside = inner.score * 0.8;
  const score = Math.max(own.score, inside), shared = [...new Set([...own.shared, ...inner.shared])].map(label);
  return score >= 0.34 && shared.length ? [{ id: t.id, name: t.name, builtin: !!t.builtin, score: round(score),
    why: `shares: ${shared.join(", ")}${own.score < inside ? " (found in lesson titles inside this track)" : ""}` }] : [];
}
function likeItem(q: Set<string>, it: KnownItem) {
  const { score, shared } = overlap(q, terms(it.title));
  return score >= 0.5 && shared.length ? [{ ...it, score: round(score), why: `shares: ${shared.map(label).join(", ")}` }] : [];
}
export function similarity(topic: string, known: { tracks: KnownTrack[]; items: KnownItem[] }) {
  const q = terms(topic);
  const similar_tracks = known.tracks.flatMap(t => likeTrack(q, t)).sort(byScore).slice(0, 5);
  const similar_items = known.items.flatMap(i => likeItem(q, i)).sort(byScore).slice(0, 8), first = similar_tracks[0];
  return {
    similar: similar_tracks.length > 0 || similar_items.length > 0, heuristic: "keyword/concept overlap, not meaning: similar:false proves nothing. Read all_tracks and judge by meaning yourself, in Arabic and English",
    similar_tracks, similar_items,
    suggestions: first ? ["Tell the owner about the overlap, then do what was asked: a new subject still gets its own track.",
      `If the owner wants to link or merge with "${first.name}" (${first.id}), that is their call: use move_content for existing items.`] : [],
  };
}
