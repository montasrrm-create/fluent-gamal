// «ليه؟» of a word: the word with its meaning, then the author's explanation when there is one. Shared by words and match.
import { escapeText } from "./normalize";

export const wordWhy = (en: string, ar: string, why?: string): string =>
  `<p><b>${escapeText(en)}</b> = ${escapeText(ar)}</p>${why ?? ""}`;
