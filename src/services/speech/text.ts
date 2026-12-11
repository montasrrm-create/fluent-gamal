// The words so far from a SpeechRecognition results list, rebuilt from 0 every time (no lost or doubled words).
import type { RecResults } from "./win";

export function liveText(results: RecResults): { fin: string; all: string } {
  let fin = "", tmp = "";
  for (let i = 0; i < results.length; i++) {
    const x = results[i], t = (x?.[0]?.transcript ?? "").trim();
    if (!x || !t) continue;
    if (x.isFinal) fin += t + " ";
    else tmp += t + " ";
  }
  return { fin: fin.trim(), all: (fin + tmp).trim() };
}

/** at the end: the final words, unless the interim words go further (some engines end without a final) */
export function endText(fin: string, all: string): string {
  return fin && !all.startsWith(fin) ? fin : all;
}
