// Sample data for this type: tests, gallery page, layout check. LONG on purpose, with separated and inflected
// phrasal verbs, a [shown|key] link, hyphens, contractions and Arabic meanings that mix in English words.
import type { PassageData } from "./kind";
import { glossary } from "./fixture.glossary";

const text = `Every team that writes software runs into the same problem sooner or later: someone changes the code on Friday, and on Monday nobody can figure out why the app stopped working. Code review is the habit that keeps a team out of this kind of trouble.

The idea is simple. You finish a feature, you open a pull request, and a teammate looks it over before it gets merged. A good reviewer doesn't just point out mistakes. She tries to understand what you were trying to do, and then she asks questions. If something isn't clear, she'll ask you to write it down, so the next person won't have to work it out from scratch.

Don't take the comments personally. Your teammate isn't putting you down; she's looking out for the whole team. When you're running out of time, it's tempting to brush a comment off, but that usually comes back to bite you. Sort the problem out now, while the details are still fresh in your head.

Keep your pull requests small. A reviewer can read through fifty lines carefully, but nobody goes through two thousand lines line by line. If a change is too big, split it up into smaller steps and ship them one at a time. You'll get feedback faster, and it's much easier to roll a small change back when something goes wrong in production.

Finally, say thank you. A well-written review takes real effort, and people who feel appreciated keep showing up for each other.`;

export const fixture: PassageData = {
  title: "Code Review Without Tears: How a Small Team Catches Problems Before Its Users Do",
  text,
  glossary,
};
