// A reading article («قراءة»): one English text outside any lesson, where every word belongs to one unit of meaning that is
// stored with it. Same word check as a lesson's passage, stricter: the author gives every word the meaning it has in this text.
import type { JsonObject } from "../../core/http/request.ts";
import { checkLevel, checkMixedText, NEW_TRACK_HINT, type Checked, type CheckOptions } from "./common.ts";
import { TRACK_IDS } from "./builtin.gen.ts";
import { ARABIC, Report } from "./report.ts";
import { checkTappable } from "./steps/passage.ts";

export const ARTICLE_MIN = 800;
const FIELDS = ["id", "ar", "lvl", "min", "intro", "title", "text", "glossary", "sentences"];
const SLUG = "a[a-z0-9]+(-[a-z0-9]+)*";
/** "<track>-a…": tells an article from a lesson ("-p…") and a grammar unit ("g-p-…") by its id alone */
export const ARTICLE_ID = new RegExp(`^[a-z][a-z0-9]+-${SLUG}$`);

export function validateArticle(article: unknown, trackIds: string[] = TRACK_IDS, { why = true }: CheckOptions = {}): Checked {
  const report = new Report(why);
  if (!report.object("article", article, FIELDS)) return { ok: false, errors: report.errors };
  const { id, ar, intro } = article;
  if (typeof id !== "string" || !ARTICLE_ID.test(id) || !trackIds.includes(id.split("-")[0] ?? ""))
    report.add(`id: must look like "<track>-a<number or slug>", e.g. "hp-a01" (lowercase; track one of ${trackIds.join(", ")}; ${NEW_TRACK_HINT.replace("a lesson", "an article")})`);
  report.plain("ar", ar, { min: 3, max: 120 });
  checkLevel(article.lvl, report);
  report.integer("min", article.min, 1, 30);
  if (report.plain("intro", intro, { min: 10, max: 300 }) && !ARABIC.test(intro)) report.add("intro: must be Arabic (Egyptian): one or two lines that make the learner want to read it");
  checkTappable(article as JsonObject, report, { at: "", min: ARTICLE_MIN, plain: true });
  checkMixedText(article, report);
  return { ok: !report.errors.length, errors: report.errors };
}
