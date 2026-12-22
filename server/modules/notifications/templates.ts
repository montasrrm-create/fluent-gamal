// Reminder texts. Our own copy (Egyptian Arabic, no emoji, no mascot).
import type { Moment } from "./schedule.ts";

export interface Template { id: string; title: string; body: string }
export interface GroupedTemplate extends Template { group: "daily" | "streak" | "saver" | "back" | "long"; ok: (d: Moment) => boolean }

export const TEMPLATES: GroupedTemplate[] = [
  // everyday
  { id: "daily-5min",   group: "daily", ok: d => d.inactive <= 1, title: "خمس دقايق بس؟", body: "درس صغير دلوقتي، وبكرة الكلام يطلع منك أسهل." },
  { id: "daily-story",  group: "daily", ok: d => d.inactive <= 1, title: "الحكاية مستنياك", body: "القصة اللي بدأتها لسه ماخلصتش. يلا نكمّلها؟" },
  { id: "daily-vibe",   group: "daily", ok: d => d.inactive <= 1, title: "وقت الإنجليزي اللي على مزاجك", body: "اقعد مرتاح، وخلّينا نلعب بالكلمات شوية." },
  { id: "daily-words",  group: "daily", ok: d => d.inactive <= 1, title: "كلماتك محتاجة مراجعة", body: "مراجعة سريعة دلوقتي تثبّتها في دماغك قبل ما تهرب." },
  { id: "daily-brain",  group: "daily", ok: d => d.inactive <= 1, title: "دماغك صاحية؟", body: "سؤالين قواعد في جيم القواعد، ونشوف هتجيب كام." },
  // streak (3+ days)
  { id: "streak-keep",  group: "streak", ok: d => d.streak >= 3 && d.inactive <= 1, title: "{n} يوم ورا بعض!", body: "ماتكسرش السلسلة. درس واحد يكفي النهارده." },
  { id: "streak-proud", group: "streak", ok: d => d.streak >= 7 && d.inactive <= 1, title: "أسبوع وأكتر من غير ما توقف", body: "{n} يوم! كمّل وخلّيها {n1}." },
  // streak saver (late, streak about to break)
  { id: "saver-tonight", group: "saver", ok: d => d.atRisk, title: "سلسلة الـ {n} يوم هتضيع الليلة", body: "فاضل كام ساعة على نص الليل. درس سريع ويتحفظ كل اللي عملته." },
  { id: "saver-quick",   group: "saver", ok: d => d.atRisk, title: "لسه فيه وقت تنقذها", body: "خمس دقايق دلوقتي، والـ {n} يوم يكمّلوا." },
  // comeback (missed 2–6 days)
  { id: "back-miss",    group: "back", ok: d => d.inactive >= 2 && d.inactive <= 6, title: "وحشتنا!", body: "الرجوع أسهل مما تتخيل. ابدأ بدرس خمس دقايق." },
  { id: "back-words",   group: "back", ok: d => d.inactive >= 2 && d.inactive <= 6, title: "الكلمات بدأت تهرب", body: "مراجعة سريعة ترجّعها قبل ما تتنسي خالص." },
  { id: "back-fresh",   group: "back", ok: d => d.inactive >= 2 && d.inactive <= 6, title: "نبدأ من جديد؟", body: "مش لازم تعوّض اللي فات. درس واحد النهارده كفاية." },
  // long break (7–20 days, every 3 days)
  { id: "long-easy",    group: "long", ok: d => d.inactive >= 7, title: "لسه مكانك محفوظ", body: "تقدمك ونقطك زي ما هي. تعالى كمّل وقت ما تحب." },
  { id: "long-story",   group: "long", ok: d => d.inactive >= 7, title: "فيه قصص جديدة مستنياك", body: "اختار أي مسار يعجبك، والدرس خمس دقايق بس." },
];
export const GOODBYE: Template = { id: "goodbye", title: "شكل التذكير مش جايب نتيجة", body: "هنوقف الرسايل دي دلوقتي. لما تحب ترجع، إحنا هنا." };

/** {n} = days of the streak, {n1} = one more */
export const fill = (text: string, streak: number): string => text.replace(/\{n1\}/g, String(streak + 1)).replace(/\{n\}/g, String(streak));

/** where a tap on the notification lands */
export function landingPage(id: string): string {
  const page = id.startsWith("daily-words") || id === "back-words" ? "/review.html" : id === "daily-brain" ? "/grammar.html" : "/index.html";
  return `${page}?from=push`;
}
