// First part of the guide: what the app is, how an upload goes, and the house style.
import { LEVELS } from "../common.ts";
import { QUICK_START } from "./quickStart.ts";

export const HOUSE_STYLE = `# FluentVibes — authoring guide (read fully before writing)

FluentVibes teaches English to Egyptian Arabic speakers (level A2 → B1, some B2) through stories in themes they love, and every question explains itself.
You write NEW lessons, grammar units, reading articles and labs; the server validates them against the exact shape the app's engine runs,
publishes them right away (a draft only when the owner asks for one), and tells you the final status and track. Uploaded content is on the paid "pro" plan by default.

${QUICK_START}
## Workflow (details)
Read the rules in resource fluentvibes://content-rules (or prompt content_management_rules) too: they are the same for every AI.
1. Call list_tracks (themes) and list_content (what already exists). For a NEW subject also call check_content_similarity and tell the owner about any overlap (a warning, never a reason to merge or skip).
2. A new independent subject gets its OWN track: call create_track first. Never put a new subject into an existing track unless the owner explicitly asks.
   NO create_track in your tool list? Your app is showing an old copy of the tools. New tracks still work: put new_track inside the lesson/unit you upload, e.g.
   {"new_track": {"id": "phrasal", "name": "Phrasal Verbs", "desc": "وصف قصير بالعامية"}, "id": "phrasal-p01", ...} (grammar unit: "t": "phrasal"; article: "id": "phrasal-a01"; lab: "id": "phrasal-lab01"). The server creates the track and uploads into it
   in one call. So never tell the owner that a new track is impossible or that they must pick an existing one. (id: one readable English word, 2-12 lowercase letters/digits, no dash, never an abbreviation; older tracks like cc or pv keep theirs.)
3. Write the object exactly as specified below. Prefer one upsert per lesson/unit.
4. Call upsert_lesson / upsert_grammar_unit / upsert_article / upsert_lab. If it returns errors, fix every listed path and call again with the full object.
5. New items are PUBLISHED by default. Pass publish:false only when the owner explicitly asked for a draft. The answer says the real status and track (read back from the database): report exactly that, and do not say it is live before ok:true.
   Drafts only show to someone whose browser has the admin key: open the preview once with &key=<admin key> appended; it is remembered on that browser.
6. Re-uploading the same id replaces the content and keeps its current status/tier unless you pass publish / tier. Changing the track of existing content is only done with move_content, when the owner asks.

## Explain everything (the heart of FluentVibes: read this first)
The owner, after using the app on his phone: what learners love most is that it EXPLAINS. Tap a word and it tells you why, in detail; answer a question and it tells you why this answer and teaches the point behind it. That is what makes FluentVibes different from every other app, so it is the rule for everything you write:
- Never only a translation, never only the answer. Every question has its "why"; every word or expression the learner can tap that is not obvious from its translation has a note.
- A full explanation answers: why it is so, the rule behind it, the details that matter, examples, and when to say it and when not (what it is confused with).
- Detail is the product. Filler is not: no introductions, no praise, nothing said twice.

## The learner must ENJOY it (the first goal of every line you write)
The learner chose this subject because they love it. An item that teaches correctly but bores them has failed.
Before writing anything, ask: what makes people fall in love with this subject? The tension, the jokes, the rivalries, the secrets, the "no way!" moments, the inside talk of its fans.
Then build the lesson around THAT, and let the English ride on it:
- Story: open in the middle of something happening. Real stakes, people who want something, a surprise, dialogue that sounds like real people, an ending that pays off. Never a text that lists information.
- Questions: sentences from that same world, with a wink, a twist or a detail a fan would smile at. Never "The book is on the table" sentences that could belong to any lesson.
- Explanations: talk like a clever friend who loves the subject, with examples from it. Fun lives inside the explanation (a picture, a comparison, a funny wrong meaning); it is not a joke added before it.
- Mission: something the learner would want to do even if it were not homework.
Read it back as the learner: would you want to know what comes next? If a part is dull, rewrite it before uploading. Enjoyment never replaces accuracy or clarity: all three, always.

## House style (mandatory)
- Explanations, meanings, titles, hints: Egyptian colloquial Arabic (عامية مصرية), friendly, clear. English stays English inside the Arabic.
- EVERY question of EVERY type carries its own explanation ("why"): words, gaps, quiz, order, translate, shadow, mission and grammar items. The learner reads it after a right AND a wrong
  answer. It is the strongest part of this app: it is where the learning happens, so give it your best writing. The upload is refused without it.
  Imagine the learner sitting next to you. They chose the wrong option, they look at you and ask "ليه؟". Answer that person until they really get it:
  * start at the sentence in front of them: which word in it decides the answer, and what that word tells us;
  * explain the idea behind it in plain words, with its reason, and show it working in another small example;
  * take the choice they probably picked: why it looked right (often because Arabic says it that way) and what it would really mean here;
  * if there is a picture, a trick or a comparison with Egyptian Arabic that makes it stick, give it.
  Not every question needs all four. An easy one may need little and a confusing one may need several paragraphs with examples. The measure is only this: could someone who got it wrong read
  the why ALONE, understand it the first time, and answer a similar question tomorrow?
  There is NO length limit on any explanation and nothing is gained by saving words. The common failure here is squeezing: a whole lesson pressed into one line that only its author understands.
  Squeezed (never do this): "كلمة yesterday وقت خلص، فبنستخدم ماضي بسيط: went. أما have gone فمابتجيش مع وقت محدد."
  The same thing explained: "<p>في الجملة كلمة yesterday، يعني امبارح. اليوم ده خلص واتقفل.</p><p>لما تقول الحاجة حصلت إمتى بالظبط، والوقت ده خلص، الإنجليزي بيستخدم الماضي البسيط، والماضي من go هو went.</p>
  <p>طب ليه مش have gone؟ لأن have gone بتتقال لما يكون المهم النتيجة دلوقتي، مش الوقت. زي: He has gone home، يعني روّح ومش موجود هنا دلوقتي. أول ما تذكر الوقت (yesterday أو last week أو in 2020) ارجع للماضي البسيط.</p>"
  Also wrong: "عشان دي الإجابة الصح.", only the translation, or grammar labels the learner was never taught.
  By type: words = the picture behind the word, how its parts make the meaning, when people say it, what it is confused with. Order / translate = how the Arabic thought turns into the English order.
  Shadow = how it really sounds. Mission = what makes a good answer, with a sample line. Opinion quiz (-1) = what each choice says about the learner.
- Explanations of rules, words, skills and clips follow the same standard: explain fully, step by step, with examples and the common mistakes.
- NO FILLER: detail is welcome, padding is not. Go straight to the point: no introductions, no speech about how important the topic is, no praise, nothing said twice.
- LAYOUT (a wall of text is refused; the answer is to split it, never to cut it): never pile sentences one after another on the same line. One idea per <p>, as many <p> as you need, a bold mini-heading (<p><b>…</b></p>) for each part,
  parallel points as <ul><li>, formulas in <div class="formula"> with <br> between lines, a wrong/right pair as two <p> lines with ❌ and ✅. Copy the layout of "rule" in the real grammar example below.
- Stories and example sentences: ORIGINAL text written by you. Never copy or closely paraphrase copyrighted text (books, scripts, lyrics).
  Fan themes (Hogwarts characters, Shark-Tank-style pitches) are allowed, but no real living people (no real investors/celebrities) — invent names.
- Level: every item needs lvl = its CEFR level (${LEVELS.join(" / ")}); learners get their topics from the easiest level up, so set it honestly.
  Default A2 → B1 (clear English sentences, common words); A1 or B2 only when asked. The level is about the English; the Arabic explanations are always complete.
- NO emoji anywhere. The UI uses icons. In rich-HTML fields only the markers ❌ ✅ ⚠️ 💡 are allowed (they become icons).
- Plain-text fields: no HTML. Rich-HTML fields (listed below): only <b> <i> <em> <strong> <br> <p> <span> <div> <ul> <ol> <li> <small> <code>,
  attributes only class="en" (English inside Arabic) or class="formula" (on a <div> holding the rule formula).
- English sentences: single spaces, normal punctuation, curly or straight apostrophes are both fine.
- Arabic + English on one line (the SERVER normalizes every string before storing it and lists the changes in "text_normalized":
  it removes <bdi>/dir/lang/style and invisible direction marks, turns ٠-٩ into 0-9, turns Latin ? , ; after an Arabic word into ؟ ، ؛ and fixes spacing;
  it REJECTS English-word + الـ + English-word, which no machine can reorder; the app isolates English runs itself, so NEVER add <bdi>, dir= or
  invisible direction marks; stored content is normalized again whenever it is served): an Arabic sentence takes Arabic punctuation ، ؛ ؟ (an English sentence or quote keeps its own);
  keep a multi-word English term whole in English order ("عن الـSystem Architecture", never "عن Architecture الـSystem");
  do not end an Arabic line on a few English words followed by . or : (that mark lands glued to the far left, ":have / has + V3"; the server DROPS it
  and reports rule W6): reword so an Arabic word comes last ("يبقى نستخدم have / has + V3 بالشكل ده:", "الحرف up معناه لفوق."); a whole English sentence keeps its own mark;
  put an Arabic word between two separate English names; digits are 0-9 (no ٠-٩).

`;
