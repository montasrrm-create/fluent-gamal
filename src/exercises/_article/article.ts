// مقالة: one English text to read for its own sake, outside any lesson. Every word belongs to one unit of meaning (a word, a
// whole phrasal verb or expression, or a whole sentence) and the meanings are stored with it: nothing is translated live.
// The same text and matcher as القطعة (passage). The server refuses an article with a word that has no meaning
// (server/modules/authoring/article.ts); a learner who opens one never pays for it, so only the shape is checked here.
import { z } from "zod";
import { arabic, english } from "@schema/text";
import { Level } from "@schema/level";
import { readable } from "@schema/tolerant";
import type { Content, ContentError } from "@services/content/content";
import { Glossary, Sentences } from "../passage/kind";
import { TEXT_MAX } from "../passage/shared/problems";

export const Article = z.object({
  id: z.string().regex(/^[a-z][a-z0-9]*-a[a-z0-9]+(?:-[a-z0-9]+)*$/, 'like "hp-a01"'),
  ar: arabic(120),
  lvl: Level,
  min: z.number(),
  /** one or two Arabic lines that make the learner want to read it */
  intro: arabic(300),
  title: english(100),
  text: english(TEXT_MAX),
  glossary: Glossary,
  sentences: Sentences.optional(),
}).strict();
export type Article = z.infer<typeof Article>;
export type ArticleLoaded = { ok: true; article: Article } | { ok: false; error: ContentError };

export const trackOf = (id: string): string => id.split("-")[0] ?? "";

export async function loadArticle(content: Content, id: string): Promise<ArticleLoaded> {
  const r = await content.article(id);
  if (!r.ok) return r;
  const a = readable(Article, r.body.data);
  return a.ok ? { ok: true, article: a.data } : { ok: false, error: "bad_data" };
}
