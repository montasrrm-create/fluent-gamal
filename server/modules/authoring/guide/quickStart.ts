export const QUICK_START = `## Quick start (the whole job in 4 calls)
1. list_tracks: see the tracks and what exists. Is the subject new? Pick a short new id for its own track, e.g. "phrasal".
2. New subject only: create_track {"id":"phrasal","name":"الأفعال المركبة","skill":"Phrasal Verbs in Context","desc":"...","icon":"puzzle"}: id = one readable English word for the subject (never an abbreviation), name = the clear Egyptian Arabic name learners see, skill = its short ENGLISH name printed on the certificate (every track is a Bit Skill). No such tool in your list? Put the same object as "new_track" inside the upload in step 3.
3. upsert_lesson {"lesson": {...}} (a story lesson), upsert_grammar_unit {"unit": {...}} (a rule, drill or test), upsert_article {"article": {...}} (قراءة: a text to enjoy, where every word can be tapped for its meaning; section C) or upsert_lab {"lab": {...}} (تطبيق عملي: a real job solved step by step from real documentation; section D). Copy the shape of the real examples at the end of this guide.
4. The answer has ok:true, status and public_url: tell the owner exactly that and stop.
Two things decide whether the item is good:
- The learner enjoys it. They chose the subject because they love it: find what people love about it and write everything around that (see "The learner must ENJOY it").
- Every question of every type (words, gaps, quiz, order, translate, shadow, mission, grammar items) has a "why" in Arabic that really explains. Write it with the question, as if answering a learner who got it wrong and asks "ليه؟".
  No explanation in this app has a length limit: say everything the learner needs to understand, clearly, and nothing that does not teach. Lay it out in <p> and <ul><li>.
Lesson with its own drill: upload the grammar unit first, then the lesson with "drill":"g-p-...".

## Small jobs (no need to send a whole object)
- Not sure an upload will pass: add "dry_run": true to any upsert_*: every error (and every missing article meaning) is listed and nothing is saved.
- Fix a title, a typo, one question or a few meanings in a stored item: patch_content {"id":"hp-p01","edits":[{"path":"quiz[0][0]","value":"..."}],"fields":{"ar":"..."},"remove":["glossary[78]"],"append":{"glossary":[...]}}. One sentence of a long text: {"path":"text","find":"old sentence","value":"new one"}. It passes the same checks as an upload.
- Publish, hide or re-plan several items: set_status / set_tier with "ids": ["br-p05","br-p06"].
- The next free id: get_next_id {"track":"st","kind":"lesson"}. Find an item: list_content {"query":"...","summary":true}.

## What is normal here, and what is not
Normal, keep going:
- ok:true: it is saved and checked in the database. Do not upload it again "to be sure".
- similar_content: only a notice. Mention it to the owner; it never blocks and is not a reason to change or skip the work.
- text_normalized or auto_fixed: the server corrected small things and SAVED the item. No second upload needed.
- ok:false with errors: nothing was saved. All problems found are listed together, each with the correct shape. Fix them all, send the full object once. A missing why is written properly, not filled in to pass the check.
- "built into the app" or tier "pro": expected, not errors.
Not normal, stop and tell the owner:
- the same error after two corrected tries, "the server failed", "verification failed" or "Unauthorized". Do not loop, do not change the content, and do not say it worked.
Never: send test or empty uploads to learn the format (they would be published to real learners), invent ids, delete or overwrite something to get past an error, or tell the owner that new tracks are impossible.
`;
