// Plain types shared by the passage matcher. No imports: this folder is also copied into the server (see tools/gen-registry.mjs).

/** one glossary entry as the author writes it */
export interface GlossaryEntry {
  /** the unit in its base form: "pick up", "run out of", "pull request" */
  en: string;
  ar: string;
  /** extra written forms of the whole unit that the automatic inflections miss: "ran out of" */
  forms?: string[] | undefined;
  /** a phrasal verb that may be split by a short object: "pick it up" */
  split?: boolean | undefined;
  /** this meaning holds only inside this piece of the text ("light jacket"): a word that means two things has two entries */
  in?: string | undefined;
  /** an expression worth learning: coloured in an article (a split phrasal verb and a whole sentence always are) */
  mark?: boolean | undefined;
  note?: string | undefined;
}

/** a sentence or clause that means something only as a whole ("That ship has sailed."): a tap on any word shows all of it */
export interface SentenceEntry { /** exactly as written in the text */ en: string; ar: string; note?: string | undefined }

export interface PassageText {
  title: string;
  text: string;
  glossary: GlossaryEntry[];
  sentences?: SentenceEntry[] | undefined;
}

/** one word (or number) of the text */
export interface Token {
  text: string;
  start: number;
  end: number;
  /** lower-case, curly apostrophes made straight */
  key: string;
  /** "developer's" also matches "developer" */
  alt?: string | undefined;
  /** digits only: never needs a meaning */
  number: boolean;
}

/** what one tap shows: a whole unit, whatever number of words it has */
export interface Unit {
  label: string;
  ar: string;
  note?: string | undefined;
  /** glossary index, or -1 for a built-in function word or a whole sentence */
  entry: number;
  /** index in `sentences`, when the whole sentence is one unit */
  sentence?: number;
  /** coloured in the text before any tap: worth noticing */
  mark: boolean;
  /** token indexes of its parts, in reading order */
  tokens: number[];
}

export interface Para {
  text: string;
  tokens: Token[];
  units: Unit[];
  /** per token: index in units, or -1 (a number, or a word with no meaning) */
  unitOf: number[];
}

export interface Analysis {
  paras: Para[];
  /** words with no meaning, as written, without repeats */
  missing: string[];
  /** glossary entries that are never found in the text */
  unused: number[];
  /** sentences that are never found in the text */
  lost: number[];
  /** problems with [shown|key] links */
  links: string[];
}
