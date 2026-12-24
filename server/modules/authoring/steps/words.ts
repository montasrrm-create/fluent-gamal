import { isObject, type JsonObject } from "../../../core/http/request.ts";
import { AR, columns, EN, EXAMPLE, WHY } from "../objectRows.ts";
import type { Report } from "../report.ts";
import { example, listSchema, type LessonStep } from "../step.ts";

const shape = [["give up", "يستسلم / يبطّل", "Don't give up.",
  "<p>كلمة give لوحدها معناها «يدّي»، بس لما ييجي بعدها up المعنى بيتغيّر خالص ويبقى «يستسلم» أو «يبطّل».</p><p>تخيّل واحد بيلعب ورفع إيديه لفوق وقال «خلاص»: ده give up.</p><p>لو هتقول بطّل إيه، حط الفعل بعدها بـ ing: He gave up smoking يعني بطّل تدخين.</p>"]];
const readRow = columns(EN, AR, EXAMPLE, WHY);

/** the English side of a [english, arabic] list, lowercase; what the story may link to */
export const englishKeys = (list: unknown): Set<string> =>
  new Set(Array.isArray(list) ? list.flatMap(w => Array.isArray(w) && typeof w[0] === "string" && w[0].trim() ? [w[0].toLowerCase()] : []) : []);

/** checks an English entry and refuses a second one */
export function uniqueWord(report: Report, path: string, word: unknown, seen: Set<string>): void {
  if (!report.plain(path, word, { max: 40 })) return;
  if (seen.has(word.toLowerCase())) report.add(`${path}: duplicate word "${word}"`);
  seen.add(word.toLowerCase());
}
/** [["english", "arabic"]] pairs, used by clips and skill */
export function pairs(report: Report, path: string, list: unknown, size: { min: number; max: number; en: number; ar: number; expected: string }): void {
  if (!report.list(path, list, { min: size.min, max: size.max, optional: true })) return;
  list.forEach((t, i) => {
    if (!Array.isArray(t) || t.length !== 2) { report.add(`${path}[${i}]: must be ${size.expected}`); return; }
    report.plain(`${path}[${i}][0]`, t[0], { max: size.en });
    report.plain(`${path}[${i}][1]`, t[1], { max: size.ar });
  });
}

export const words: LessonStep = {
  key: "words", required: true, shape,
  schema: listSchema(`4-14 words: ["english", "arabic", "example sentence, or """, "why (required): what the word really says, how to remember it, what it is confused with"], ${example(shape)}`),
  guide: `- words (required, 4–14): [english, arabic meaning, example sentence (or ""), "why (rich Arabic, REQUIRED)"]. english unique, ≤40 chars. The meaning is a label
  on a button in the matching game (≤80 chars); everything else about the word belongs in its why, which the learner reads after the word card and after matching:
  the picture behind the word, how its parts make the meaning, when people really say it, and the word it gets confused with.`,
  fromObject(row) {
    const [en, ar, ex = "", why] = readRow(row) ?? [];
    return en === undefined ? null : [en, ar, ex, why];
  },
  check(value, report) {
    const seen = new Set<string>();
    if (report.list("words", value, { min: 4, max: 14 })) value.forEach((w, i) => {
      const p = `words[${i}]`;
      if (!Array.isArray(w) || w.length < 2 || w.length > 4) { report.add(`${p}: must be ["english", "arabic meaning", "example sentence" or "", "why (Arabic)"]`); return; }
      uniqueWord(report, `${p}[0]`, w[0], seen);
      report.plain(`${p}[1]`, w[1], { max: 80 });
      if (w[2] !== undefined && w[2] !== "") report.sentence(`${p}[2]`, w[2], 160);
      report.why(`${p}[3]`, w[3]);
    });
  },
};

const glossShape = [["interview", "مقابلة شغل"]];
/** harder words of the story that are NOT practised: tappable in the story, out of the exercises */
export const gloss: LessonStep = {
  key: "gloss", shape: glossShape, schema: listSchema(`Other hard words of the story, optional: ${example(glossShape)}`),
  guide: `- gloss (optional, 1–40): [["english", "arabic meaning"]] — every OTHER word or phrase in the story a learner at this level may
  not know: anything above A2, every phrasal verb (get over, figure out, show off… — known verb + known particle is still a NEW
  word), idioms and slang. Link each one in the story like a lesson word ([shown] or [shown form|gloss word]); the learner taps it
  and sees the meaning. Gloss words are not practised in the exercises. Harder words are welcome, as long as they are glossed.`,
  fromObject: columns(EN, AR),
  check(value, report, lesson: JsonObject) {
    if (value === undefined || !report.list("gloss", value, { min: 1, max: 40 })) return;
    const practised = englishKeys(lesson.words), seen = new Set<string>();
    value.forEach((g, i) => {
      const p = `gloss[${i}]`;
      if (!Array.isArray(g) || g.length !== 2) { report.add(`${p}: must be ["english", "arabic meaning"]`); return; }
      if (report.plain(`${p}[0]`, g[0], { max: 40 })) {
        const k = g[0].toLowerCase();
        if (practised.has(k)) report.add(`${p}[0]: "${g[0]}" is already in words (keep it in one list)`);
        else if (seen.has(k)) report.add(`${p}[0]: duplicate "${g[0]}"`);
        seen.add(k);
      }
      report.plain(`${p}[1]`, g[1], { max: 80 });
    });
  },
};

/** moments of an official YouTube video played inside the lesson, each with our own Arabic explanation */
export const clips: LessonStep = {
  key: "clips", shape: undefined, schema: listSchema("Optional YouTube moments, see get_authoring_guide."),
  guide: `- clips (optional, 1–8): [{"yt": "11-char YouTube id of the OFFICIAL upload", "start": seconds, "end": seconds (≤90 s after start),
  "title": "plain Arabic", "html": "rich Arabic: what happens, the angle/wordplay and why it lands — in our words, never
  the lyrics or lines written out", "terms": [["english word or short phrase", "arabic"]] (optional, ≤10)}]. Played inside the
  lesson right after the story, so the learner hears the real moment.`,
  check(value, report) {
    if (value === undefined || !report.list("clips", value, { min: 1, max: 8 })) return;
    value.forEach((c, i) => checkClip(c, `clips[${i}]`, report));
  },
};
function checkClip(c: unknown, p: string, report: Report): void {
  if (!report.object(p, c, ["yt", "start", "end", "title", "html", "terms"]) || !isObject(c)) return;
  if (!(typeof c.yt === "string" && /^[A-Za-z0-9_-]{11}$/.test(c.yt))) report.add(`${p}.yt: the 11-character YouTube video id`);
  report.integer(`${p}.start`, c.start, 0, 36000);
  const start = Number(c.start), end = Number(c.end);
  if (!(Number.isInteger(c.end) && end > start && end - start <= 90)) report.add(`${p}.end: seconds, after start, at most 90 s later`);
  report.plain(`${p}.title`, c.title, { max: 100 });
  report.explanation(`${p}.html`, c.html);
  pairs(report, `${p}.terms`, c.terms, { min: 1, max: 10, en: 40, ar: 80, expected: `["english", "arabic meaning"]` });
}
