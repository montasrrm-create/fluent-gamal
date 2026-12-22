// Text -> the sentences sent to /api/tts, same rules as js/common.js ttsClean/ttsSplit/ttsLively
// (and server/modules/speech/tts.text.ts normalizeText on the server, so the cache keys match).

export const TTS_MAX = 380;

/** drop what the server would refuse (emoji, Arabic, [brackets|hints]) and normalise quotes/dashes */
export function ttsClean(t: unknown): string {
  return String(t ?? "").replace(/[[\]]|\|[^\]]*/g, "").replace(/[‘’ʼ`´]/g, "'").replace(/[“”«»]/g, '"')
    .replace(/[–—]/g, " - ").replace(/…/g, "...").replace(/[^A-Za-z0-9À-ÿ .,!?;:'"()&%$#+=/-]/g, " ").replace(/\s+/g, " ").trim();
}

/** a bare 1-2 word line reads flat; said as a little exclamation it gets the lively intonation */
export function ttsLively(s: string): string {
  return /^[A-Za-z][A-Za-z'-]*( [A-Za-z][A-Za-z'-]*)?$/.test(s) ? s.charAt(0).toUpperCase() + s.slice(1) + "!" : s;
}

/** glue to the previous sentence: after "Mr." etc., or a piece without real words */
function joinsPrev(prev: string | undefined, s: string): prev is string {
  return !!prev && (/\b(Mr|Mrs|Ms|Dr|St|Mt|vs|etc)\.$/.test(prev) || !/[A-Za-z]{2}/.test(s)) && prev.length + s.length < TTS_MAX;
}

/** cut a long sentence at a comma (or a space) before TTS_MAX */
function cutLong(s: string, out: string[]): string {
  while (s.length > TTS_MAX) {
    let cut = s.lastIndexOf(", ", TTS_MAX);
    if (cut < 40) cut = s.lastIndexOf(" ", TTS_MAX);
    if (cut < 1) cut = TTS_MAX;
    out.push(s.slice(0, cut + 1).trim());
    s = s.slice(cut + 1).trim();
  }
  return s;
}

function addSentence(raw: string, out: string[]): void {
  let s = raw.trim();
  if (!s) return;
  const prev = out[out.length - 1];
  if (joinsPrev(prev, s)) { out[out.length - 1] = prev + " " + s; return; }
  s = cutLong(s, out);
  if (/[A-Za-z]/.test(s)) out.push(ttsLively(s));
}

/** one clip per sentence, so the first plays while the next downloads */
export function ttsSplit(text: unknown): string[] {
  const out: string[] = [];
  for (const para of String(text ?? "").split(/\n+/)) {
    for (const s of ttsClean(para).replace(/([.!?]+["')]*)\s+/g, "$1\n").split("\n")) addSentence(s, out);
  }
  return out;
}
