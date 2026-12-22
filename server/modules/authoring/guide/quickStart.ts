export const QUICK_START = `## Quick start (the whole job in 4 calls)
1. list_tracks: see the tracks and what exists. Is the subject new? Pick a short new id for its own track, e.g. "pv".
2. New subject only: create_track {"id":"pv","name":"Phrasal Verbs","desc":"...","icon":"puzzle"}. No such tool in your list? Put the same object as "new_track" inside the upload in step 3.
3. upsert_lesson {"lesson": {...}} (a story lesson; add "passage" for a long tap-any-word reading) or upsert_grammar_unit {"unit": {...}} (a rule, drill or test). Copy the shape of the real examples at the end of this guide.
4. The answer has ok:true, status and public_url: tell the owner exactly that and stop.
Every question (gaps, quiz, order, translate, grammar items) needs its "why": the reason the answer is right, in Arabic. Learners see it after every answer. Write it together with the question, not at the end.
Long explanations: full detail, no filler, and laid out in <p> and <ul><li>. Never sentence after sentence in one block.
Lesson with its own drill: upload the grammar unit first, then the lesson with "drill":"g-p-...".

## What is normal here, and what is not
Normal, keep going:
- ok:true: it is saved and checked in the database. Do not upload it again "to be sure".
- similar_content: only a notice. Mention it to the owner; it never blocks and is not a reason to change or skip the work.
- text_normalized or auto_fixed: the server corrected small things and SAVED the item. No second upload needed.
- ok:false with errors: nothing was saved. All problems found are listed together, each with the correct shape. Fix them all, send the full object once.
- "built into the app" or tier "pro": expected, not errors.
Not normal, stop and tell the owner:
- the same error after two corrected tries, "the server failed", "verification failed" or "Unauthorized". Do not loop, do not change the content, and do not say it worked.
Never: send test or empty uploads to learn the format (they would be published to real learners), invent ids, delete or overwrite something to get past an error, or tell the owner that new tracks are impossible.
`;
