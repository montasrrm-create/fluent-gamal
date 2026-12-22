// Second part: the tracks and the two special kinds of tracks.
import { TRACKS_INFO } from "../builtin.gen.ts";

export interface GuideTrack { id: string; name: string; desc: string; explicit?: boolean; casestudy?: boolean }
const idsOf = (key: "explicit" | "casestudy"): string => (TRACKS_INFO as GuideTrack[]).filter(t => t[key]).map(t => t.id).join(", ") || "none";
const line = (t: GuideTrack): string => `- ${t.id}: ${t.name} — ${t.desc}${t.explicit ? " [EXPLICIT +18]" : ""}${t.casestudy ? " [CASE STUDY: real company]" : ""}`;

export const themes = (tracks: GuideTrack[]): string => `## Tracks (themes)
${tracks.map(line).join("\n")}

Case-study tracks (${idsOf("casestudy")}) are the one exception to "no real people": they teach from a real company's documented history.
Tell only well-documented facts (with the year), never invent dialogue, thoughts or quotes for real people (living or dead), quote at most one short famous line
(slogan or tagline, under 12 words), and never reproduce ad scripts, speeches, lyrics or book passages. Invented scenes may use only fictional characters,
e.g. a learner-like founder applying the lesson to their own project. Use company and product names as plain text: no logos.

Explicit (+18) tracks (${idsOf("explicit")}): the learner opted in and confirmed their age, so teach the language as it is really used,
uncensored: swear words, sexual and crude slang, insults, and slurs spelled out in full (never f*ck). Explain how strong each word is, who can say it,
and where it would get you in trouble; slurs are taught so the learner recognises them and knows not to use them. All other tracks stay clean.

`;
