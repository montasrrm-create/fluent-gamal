// The one rule about «ONLY WHAT I CHOSE»: which tracks, lessons, units and review items are the learner's. Every screen
// asks here; none filters by itself. A track is in scope only when it is in the saved interests (no "everything"
// fallback). The other way in is opening something yourself (S.own). Pure.
import type { LessonCard, GrammarCard, Track } from "@schema/catalog";
import { isLocked } from "../content/plan";
import { openMistakes, type OpenMistake } from "../progress/mistakes";
import { profileOf } from "../progress/profile";
import type { State } from "../progress/state";
import type { PathInput } from "./path";

export const chosenTracks = (s: State): Set<string> => new Set(profileOf(s).interests);
const mine = <T extends { track: string }>(s: State, list: T[]): T[] => {
  const chosen = chosenTracks(s);
  return list.filter(c => chosen.has(c.track));
};

export const scopeLessons = (x: PathInput): LessonCard[] => mine(x.state, x.catalog.lessons);
export const scopeUnits = (x: PathInput): GrammarCard[] => mine(x.state, x.catalog.grammar);
/** everything of the chosen tracks, of every kind: what a count of «content in your topics» means */
export const scopeAll = (x: PathInput) =>
  [...scopeLessons(x), ...scopeUnits(x), ...mine(x.state, x.catalog.articles), ...mine(x.state, x.catalog.labs)];
/** the units of the other tracks: only behind «باقي القواعد» */
export function otherUnits(x: PathInput): GrammarCard[] {
  const chosen = chosenTracks(x.state);
  return x.catalog.grammar.filter(u => !chosen.has(u.track));
}

/** what a practice round may take from: open lessons of the chosen tracks; explicit (+18) ones also need the age */
export function practiceLessons(x: PathInput): LessonCard[] {
  const adult = profileOf(x.state).adult, explicit = new Set(x.catalog.tracks.filter(t => t.explicit).map(t => t.id));
  return scopeLessons(x).filter(l => !isLocked(l, x.plan) && (adult || !explicit.has(l.track)));
}

/** «من اهتماماتك» and the rest, for the one screen that shows everything */
export function topicGroups(x: PathInput): { mine: Track[]; others: Track[] } {
  const chosen = chosenTracks(x.state);
  return { mine: x.catalog.tracks.filter(t => chosen.has(t.id)), others: x.catalog.tracks.filter(t => !chosen.has(t.id)) };
}

/** still the learner's to continue: from a chosen track, or something they opened themselves */
export const isTheirs = (s: State, card: { id: string; track: string }): boolean => chosenTracks(s).has(card.track) || Boolean(s.own?.[card.id]);

/** they opened it themselves (topics, library, a link): remember it, so review and «كمّل» may show it. Only needed
 *  outside the chosen tracks, which keeps the saved data small */
export const openedBySelf = (s: State, card: { id: string; track: string }, at: number): State =>
  (isTheirs(s, card) ? s : { ...s, own: { ...s.own, [card.id]: at } });

/** a lesson's grammar step can belong to another track (a comedy lesson drilling a Harry Potter rule): shown only when
 *  that track is the lesson's own or a chosen one */
export const drillAllowed = (s: State, lessonTrack: string, unitTrack: string): boolean =>
  unitTrack === lessonTrack || chosenTracks(s).has(unitTrack);

/** "L:<lesson>:…" and "G:<unit>:…" say where a mistake came from. One that does not, or whose source is gone from the
 *  catalog, stays: hiding it would look like losing it. Nothing is ever deleted here */
function inReview(x: PathInput, key: string): boolean {
  const [from, id = ""] = key.split(":");
  const list = from === "L" ? x.catalog.lessons : from === "G" ? x.catalog.grammar : [];
  const card = list.find(c => c.id === id);
  return !card || isTheirs(x.state, card) || Boolean(x.state.done[id]);
}
export const reviewMistakes = (x: PathInput): OpenMistake[] => openMistakes(x.state).filter(m => inReview(x, m.key));
// Review words need no filter: a word only joins S.srs when its lesson is finished, and finished lessons stay.
