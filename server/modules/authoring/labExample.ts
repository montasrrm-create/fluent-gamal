// The guide's example of a lab: small, but every question type is in it and every answer is in the page it links to
// (developer.wordpress.org/reference/functions/wp_trim_words/, read on 2026-12-25).
const PAGE = { label: "صفحة wp_trim_words()", url: "https://developer.wordpress.org/reference/functions/wp_trim_words/" };

export const exampleLab = {
  id: "ai-lab90", ar: "ملخصات المقالات طويلة زيادة", lvl: "B1", min: 10,
  intro: "الكروت في صفحة المدونة كل واحد بطول مختلف. الحل function واحدة، بس لازم تقرا صفحتها صح.",
  task: { title: "Every blog card has a different height", text: "Hi,\n\nThe cards on our blog page look bad because some summaries have 200 words. Please show 20 words in each card, and finish a cut summary with the words \"Read more\".\n\nWordPress already has a function for this. Read its page before you write any code, and tell me how you will call it.\n\nOmar" },
  words: [{ en: "summary", ar: "ملخص" }],
  sources: [PAGE], checked: "2026-12-25",
  steps: [
    { skill: "extract", title: "طلّع المهم من الصفحة", lead: "افتح الصفحة واقرا قسم Parameters كله.", lesson: "ai-p11", links: [PAGE], questions: [
      { type: "choice", q: "أنهي parameter لازم تديه؟", options: [
        { text: "$text", right: true, why: "<p>مكتوب جنبه required. من غير نص مفيش حاجة تتقص.</p>" },
        { text: "$num_words", why: "<p>مكتوب جنبه optional: لو سبته بياخد 55 كلمة.</p>" },
        { text: "$more", why: "<p>ده كمان optional: لو سبته بيحط ثلاث نقط في آخر النص.</p>" }] },
      { type: "fields", q: "املا من الصفحة.", hint: "<p>بص على كلمة Default جنب كل parameter، وعلى قسم Return اللي تحتهم.</p>", fields: [
        { label: "Default number of words: ___", accept: ["55", "fifty-five"], why: "<p>عمر عايز 20، يبقى الرقم الجاهز مش مناسب ولازم تكتب رقمك.</p>" },
        { label: "It returns a ___", accept: ["string"], why: "<p>قسم Return: string Trimmed text. يعني بترجّع النص بعد القص، ومابتطبعوش في الصفحة.</p>", wrong: [{ is: ["bool", "boolean", "true"], why: "<p>دي قيمة صح أو غلط. إحنا مستنيين نص نعرضه في الكارت.</p>" }] }] },
      { type: "match", q: "وصّل كل جزء بشغلته.", hint: "<p>اقرا الجملة اللي تحت اسم كل parameter على طول.</p>", pairs: [
        { left: "$num_words", right: "How many words to keep", why: "<p>الصفحة: Number of words. ده اللي هيبقى 20 عند عمر.</p>" },
        { left: "$more", right: "What to add when the text is cut", why: "<p>الصفحة: What to append if $text needs to be trimmed. كلمة if مهمة: النص القصير مش هيتزود عليه حاجة.</p>" }] }] },
    { skill: "code", title: "ابني السطر", lead: "دلوقتي طبّق كلام عمر على الـ function دي.", lesson: "ai-p10",
      code: "$short = wp_trim_words(\n    $summary,\n    20,\n    ' Read more'\n);", questions: [
      { type: "order", q: "رتّب اللي بيحصل لملخص فيه 200 كلمة.", hint: "<p>القص الأول، والإضافة على اللي فضل.</p>", items: ["The function receives 200 words.", "It keeps the first 20 words.", "It adds the ending.", "It returns the short text."], why: "<p>الإضافة بتيجي بعد القص، عشان كده Read more بتظهر كاملة ومابتتحسبش من العشرين كلمة.</p>" }] },
    { skill: "explain", title: "رد على عمر", lead: "اكتب له 2 أو 3 جمل بالإنجليزي.", questions: [
      { type: "write", q: "قول هتستخدم إيه، وهتديها إيه، وإيه اللي يحصل للملخص القصير.", words: 20, criteria: [
        { name: "ذكرت اسم الـ function", need: [["wp_trim_words"]], tip: "<p>عمر هيراجع الكود، فاكتب اسم الـ function بالظبط.</p>" },
        { name: "قلت الرقم اللي هتديه", need: [["20", "twenty"], ["words", "$num_words"]], tip: "<p>كام كلمة في الكارت؟ اكتب الرقم ومعاه كلمة words بعده.</p>" },
        { name: "وضّحت حالة الملخص القصير", need: [["short*", "fewer", "less than", "already"], ["not", "no", "same", "unchanged", "only"]], tip: "<p>ارجع لكلمة if في شرح $more: ملخص فيه 10 كلمات هيحصل له إيه؟</p>" }],
        model: "I will use wp_trim_words() and pass 20 as the number of words, with \"Read more\" as the ending. The ending is added only when the text is cut, so a short summary stays the same.",
        why: "<p>الرد ده مفيد لأنه فيه الاسم والقيم وحالة مش ظاهرة في الطلب: الملخص القصير.</p>" }] }],
};
