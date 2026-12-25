// The content-management rules, one copy for every AI that connects. The ones a machine can check are ALSO enforced in code.
export const RULES = [
  "Always publish newly created content by default.",
  "Only create drafts when the platform owner explicitly requests draft status (publish:false).",
  "Never place new subject matter inside an existing track unless the owner explicitly requests it.",
  "Every new independent learning subject gets its own dedicated track (create_track first, then the content; if your app does not show create_track, put new_track:{id,name,desc} inside the uploaded lesson/unit). Never tell the owner that only existing tracks can be used.",
  "Always inspect existing tracks and content (list_tracks, list_content, check_content_similarity) before creating new material.",
  "Warn the owner about similar or overlapping topics before proceeding.",
  "Similarity is not permission to merge, replace, or skip the new content.",
  "Never silently change the track of existing content: use move_content, only when the owner asks.",
  "Preserve existing content unless the owner explicitly requests editing, moving, or deletion.",
  "After uploading, verify that the content exists and report its actual publication status and track (the tool answer is read back from the database).",
  "Do not claim that a track or lesson was created or published until the server confirms success (ok:true).",
  "Avoid unnecessary confirmation questions. Follow the owner's established defaults and execute the requested work.",
  "Write Arabic + English text so it reads correctly (the server fixes the mechanical part, but word order is yours): Arabic sentences take Arabic punctuation (، ؛ ؟); keep a multi-word English term whole and in English word order (\"عن الـSystem Architecture\", never \"عن Architecture الـSystem\"); Western digits only; never add <bdi>, dir=, lang=, style= or invisible direction marks (the app isolates English runs by itself); keep an English example sentence in its own field or quotes instead of splicing it into the middle of an Arabic sentence.",
  "The learner's enjoyment comes first: they chose the subject because they love it. Find what makes people love it and build the story, the sentences, the questions and the explanations around that, in a lively voice.",
  "Every question of every type explains itself: words, gaps, quiz (opinion questions too), order, translate, shadow, mission and grammar items all carry a \"why\" in Egyptian Arabic, shown after a right and after a wrong answer. Write it as the answer to a learner who got it wrong and asks why, complete enough to be understood alone and the first time. There is no length limit; a why squeezed into a cryptic line is a failed why. Uploads without it are refused.",
  "Explain rules and texts in full and go straight to the point: every detail that teaches, no introductions, no filler. Lay them out: one idea per <p>, points in <ul><li>, formulas in <div class=\"formula\">. Sentences piled up in one paragraph are refused: split them, do not cut them.",
  "Reading articles (upsert_article): the text is all English and the learner taps any word to see its Arabic meaning in that context, so every word needs a meaning written by you, stored with the article (nothing is translated live). A phrasal verb or expression is one entry: a tap on any part shows the whole of it, also when its parts are apart (turn it off). A sentence that loses its meaning word by word goes in \"sentences\": a tap on any of its words shows the whole sentence's meaning. An article with a word left out, or a phrasal verb cut into words, is refused with the full list. Colour (\"mark\":true) only the expressions worth learning, never names or ordinary word groups; everything else still answers a tap. The text itself must be fun and full of expressions people really use.",
  "Labs (upsert_lab): a realistic job the learner solves by reading real documentation. Open every page yourself, take each answer from the page, and link to it; never write an answer from memory. The app grades by the rules you store (accepted answers, required words), with no AI, so list every honest way to say the right thing, and explain every option, field, pair and criterion.",
];

export const RULES_TEXT = "FluentVibes Content Management Rules\n\n" + RULES.map((r, i) => `${i + 1}. ${r}`).join("\n") +
  "\n\nWhat the server itself enforces: new items are published unless publish:false; a lesson/unit must belong to an existing track" +
  " (ids are '<track>-p...', articles '<track>-a...', labs '<track>-lab...'), so a new subject needs create_track first; the track of existing content changes only through move_content;" +
  " every upload answer returns the status and track read back from the database; new items return similarity warnings (they never block)." +
  " Text hygiene (rule 13) is enforced too: the server normalizes every string before storing it (invisible marks, <bdi>/dir/style, Arabic-Indic digits, Latin ? , ; after Arabic words, spacing),"+
  " answers with text_normalized listing what it changed, and rejects the one thing it cannot fix by machine (English word + الـ + English word); stored content is normalized again when served; normalize_content backfills old rows.";

export const INSTRUCTIONS = "Write and manage English lessons, grammar units (also tests), reading articles and labs (upsert_lab: a real job solved from real documentation, graded by rules you write) for FluentVibes, an app for Egyptian Arabic speakers. " +
  "Always call get_authoring_guide first and follow it exactly (it starts with a 4-step quick start and what is normal or not). " +
  "Every refusal lists all problems with the correct shape and a next step: do what next says, never probe with test uploads. Before creating anything call list_tracks and list_content, and check_content_similarity for a new subject. " +
  "RULES (same for every AI; full text in resource fluentvibes://content-rules): new content is PUBLISHED by default (draft only if the owner explicitly asks, publish:false); " +
  "every new independent subject gets its OWN track via create_track, never merged into an existing track unless the owner says so; " +
  "warn the owner about similar existing topics but still do what was asked; never move or change existing content silently (move_content only on request); " +
  "after uploading report the status and track the server returned and never claim success before ok:true. Do not ask needless confirmation questions. " +
  "THE LEARNER MUST ENJOY IT: they chose the subject because they love it, so find what people love about it and write the story, questions and explanations around that. " +
  "EVERY question of every type needs its \"why\" (Arabic, shown after every answer, required): explain it fully, as to a learner who got it wrong and asks why. No length limit on explanations; never squeeze one into a cryptic line. No filler or introductions; laid out in <p>/<ul><li>. " +
  "READING (upsert_article, «قراءة»): an enjoyable all-English text where the learner taps ANY word and sees its Arabic meaning in that context. You write every meaning: no word left out; a phrasal verb or expression is ONE entry, shown whole from any of its parts (turn it off → turn off); a sentence that only makes sense as a whole goes in sentences. " +
  "TEXT: in Arabic sentences use Arabic punctuation (، ؛ ؟), keep multi-word English terms whole and in English word order (\"عن الـSystem Architecture\"), Western digits only, never <bdi>/dir/style/invisible marks: the server normalizes text itself and reports text_normalized, but cannot fix word order. " +
  "The owner also manages Pro subscriptions here (grant_pro / revoke_pro / list_subscriptions) by the learner's Google email, " +
  "and watches what breaks for learners with error_report (problems grouped, most widespread first) and error_events (the raw events of one problem).";
