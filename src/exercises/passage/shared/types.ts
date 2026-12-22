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
  note?: string | undefined;
}

export interface PassageText {
  title: string;
  text: string;
  glossary: GlossaryEntry[];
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
  /** glossary index, or -1 for a built-in function word */
  entry: number;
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
  /** problems with [shown|key] links */
  links: string[];
}
