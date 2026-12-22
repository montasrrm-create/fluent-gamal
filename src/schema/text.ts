// Text field rules shared by every content schema (client, server, MCP, scripts).
// One place decides what "plain text", "rich HTML" and "an English sentence" mean.
import { z } from "zod";

const EMOJI = /\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\u200D|\u20E3/u;
const RICH_MARKERS = /❌\uFE0F?|✅\uFE0F?|✔\uFE0F?|⚠\uFE0F?|💡/gu;
const RICH_TAGS = new Set(["b", "i", "em", "strong", "br", "span", "div", "p", "ul", "ol", "li", "small", "code", "s"]);
const RICH_CLASS = /^class\s*=\s*(["'])(?:en|formula)(?: (?:en|formula))*\1$/;
export const ARABIC = /[\u0600-\u06FF]/;

/** plain text shown as-is: no HTML, no emoji, trimmed */
export const plain = (max: number, min = 1) =>
  z.string()
    .min(min, `must not be empty${min > 1 ? ` (at least ${min} characters)` : ""}`)
    .max(max, `too long (max ${max} characters)`)
    .refine(v => v === v.trim(), "remove leading/trailing spaces")
    .refine(v => !/[<>]/.test(v), "plain text only, no HTML tags or < > characters")
    .refine(v => !EMOJI.test(v), "no emoji allowed (the UI uses icons, never emoji)");

/** Arabic (Egyptian) text */
export const arabic = (max: number, min = 3) => plain(max, min).refine(v => ARABIC.test(v), "must be Arabic (Egyptian)");

/** an English sentence: plain, no Arabic letters */
export const english = (max: number) => plain(max).refine(v => !ARABIC.test(v), "must be English (no Arabic letters)");

function richProblem(v: string): string | null {
  if (EMOJI.test(v.replace(RICH_MARKERS, ""))) return "no emoji allowed (only the markers ❌ ✅ ⚠️ 💡, which become icons)";
  for (const m of v.matchAll(/<\s*(\/?)\s*([a-zA-Z0-9]+)([^>]*)>/g)) {
    const tag = (m[2] ?? "").toLowerCase(), attrs = (m[3] ?? "").trim().replace(/\/$/, "").trim();
    if (!RICH_TAGS.has(tag)) return `tag <${tag}> not allowed (allowed: ${[...RICH_TAGS].join(", ")})`;
    if (attrs && (m[1] || !RICH_CLASS.test(attrs))) return `only class="en" or class="formula" allowed on <${tag}>`;
  }
  if (/<[^>]*$|^[^<]*>/.test(v.replace(/<[^<>]*>/g, ""))) return "unbalanced < or > (write &lt; / &gt; for literal signs)";
  return null;
}

/** small whitelisted HTML (b, i, span.en, lists…) rendered by ui/Rich */
export const rich = (max: number) =>
  z.string().min(1).max(max, `too long (max ${max} characters)`).superRefine((v, ctx) => {
    const p = richProblem(v);
    if (p) ctx.addIssue({ code: "custom", message: p });
  });

/** "why is this the answer": shown after every question, right or wrong. Required for uploads (server/modules/authoring);
 *  optional here because lessons uploaded before that rule have none */
export const why = () => rich(2500).optional();

/** [English, Arabic] pair: a word or a term with its meaning */
export const pair = (enMax = 40, arMax = 80) => z.tuple([english(enMax), arabic(arMax, 1)]);
