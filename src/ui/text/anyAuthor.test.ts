// The guarantee behind «any lesson, from any AI model»: over a thousand made-up mixes of Arabic, English, numbers, tags and
// marks go through the text engine, and what every reader needs must hold for each of them.
import { isolate } from "./isolate";
import { LINE_BREAK, tidy } from "./tidy";

const PIECES = ["الـ", "اكتب", "وبعدين استخدم", "ده مهم.", "ليه؟", "تمام،", "مثال:", "docs", "docs:", "API key,", "Node 18.", "give up", "<b>pick up</b> =", "<b>خلّي بالك.</b>",
  "I ran out of time.", "Did you see it?", "<code>npm run dev</code>", "<span class=\"en\">look after</span>", "—", "(past simple)", "«no cap»", "12", "45%", "2026-11-03", "etc.", "1. افتح", "2. اكتب", "\n", "R&amp;D", "&quot;Pitch&quot;", "/ → +", "V3.", "C++", ".NET", "@name", "+18", "+20 100 123 4567", "5+ سنين", "$500.", "So what?", "Bars!", "/start"];

/** always the same numbers, so a failure can be repeated */
function random(seed: number): () => number {
  let x = seed;
  return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
}
const mixes = Array.from({ length: 1200 }, (_, i) => {
  const rnd = random(i + 1);
  return ["نص", ...Array.from({ length: 2 + Math.floor(rnd() * 9) }, () => PIECES[Math.floor(rnd() * PIECES.length)] ?? "")].join(" ");
});
const bare = (h: string) => h.replace(/<[^>]*>/g, "").replace(/&quot;/g, "\"").replace(/[\s—:-]/g, "");
function nested(h: string): boolean {
  const open: string[] = [];
  for (const m of h.matchAll(/<(\/?)([a-z]+)[^>]*>/g)) if (m[1]) { if (open.pop() !== m[2]) return false; } else open.push(m[2] ?? "");
  return open.length === 0;
}

test("no word is lost or moved, the tags stay closed, and a second pass changes nothing", () => {
  for (const m of mixes) {
    const t = tidy(m), out = isolate(t, "rtl");
    expect(bare(out), m).toBe(bare(m));
    expect(nested(out), out).toBe(true);
    expect(tidy(t), m).toBe(t);
    expect(isolate(out, "rtl"), m).toBe(out);
  }
});

test("no English is left loose in an Arabic line, and no isolate swallows the Arabic sentence's mark", () => {
  for (const m of mixes) {
    const out = isolate(tidy(m), "rtl");
    const loose = out.replace(/<(bdi|code)>[\s\S]*?<\/\1>/g, "").replace(/<[^>]*>|&[a-z]+;/g, "");
    expect(loose, out).not.toMatch(/[A-Za-z]/);
    // a whole English sentence keeps its own full stop
    const said = out.replace(/<bdi>[^\u0600-\u06FF]*?(?:I ran out|Did you see)[^\u0600-\u06FF]*?<\/bdi>/g, "");
    for (const line of said.split(LINE_BREAK).filter(l => /[\u0600-\u06FF]/.test(l))) expect(line, m).not.toMatch(/(?<!etc)[.:,;](?:<\/[a-z]+>)*<\/bdi>/);
  }
});

test("a new sentence never continues on the line of the one before it", () => {
  for (const m of mixes) {
    const text = tidy(m).replace(/<span class="ln"><\/span>/g, "\n").replace(/<[^>]*>/g, "");
    expect(text, m).not.toMatch(/(?:ده مهم|خلّي بالك)\. +(?:اكتب|وبعدين|ده مهم|ليه|تمام|مثال|I ran|Did you)/);
  }
});
