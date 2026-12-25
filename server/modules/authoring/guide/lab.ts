// The guide's section about labs: enough for a model that never saw one to write one that is accepted, and is worth solving.
import { LAB_LIMITS } from "../lab.ts";
import { SKILLS } from "../shared/_lab/types.gen.ts";

export const LAB_GUIDE = `## D) Lab «تطبيق عملي»  (tool: upsert_lab)
A realistic job, solved step by step from REAL documentation. The learner opens the page, finds the information, decides and explains. It trains reading documentation, never memory.
The app checks every answer by fixed rules on the device: no AI, no network. So YOU write every accepted answer and every explanation, and the server refuses a lab whose own right answers do not pass its own rules.
id: "<track>-lab<n or slug>" e.g. "ai-lab01". It lives in the same track as the lessons about the subject. Order inside the track: "sort" (10, 20, 30…).

Before writing, OPEN every source page. Take each answer from the page itself, never from memory, then set checked to that day. Link to the page; copy only a short excerpt (quote, at most ${LAB_LIMITS.quote} characters).

Fields:
- ar (plain Arabic): the problem as a story title ("الإيميل اليومي بيوصل 14 مرة"), not the technology. lvl, min (int 3-90), intro (plain Arabic).
- task {"title", "text"}: plain ENGLISH, ${LAB_LIMITS.text[0]}-${LAB_LIMITS.text[1]} characters, paragraphs split by a blank line: a message from a client or a team lead. Give the symptom and the conditions, never the name of the solution when finding it is the exercise.
- words (optional, up to 12): [{"en", "ar"}] words of the task worth explaining.
- sources [{"label", "url"}]: every page the answers came from. checked: "YYYY-MM-DD".
- steps (${LAB_LIMITS.steps.join("-")}): [{"skill", "title", "lead", "links"?, "quote"?, "code"?, "lesson"?, "questions": [${LAB_LIMITS.questions.join("-")}]}]. title and lead are Arabic: what to do now. code keeps its line breaks and spaces.
  skill is one of: ${SKILLS.join(", ")}. The end screen shows a score for each, and offers "lesson" (the id of the lesson that teaches it) when it is weak.
  A full lab usually goes: understand the task → find the page and section → extract the conditions → read the code → decide → explain. Merge or drop steps when the task does not need them.

Question types (q is the question; Arabic or English):
1. choice {"options": [{"text", "right"?: true, "why"}]}: one right option = a tap answers; two or more = tick all that apply. 2-8 options. EVERY option has its own why: what is right about it, or what someone who picks it misunderstood. The app mixes the order.
2. fields {"hint", "fields": [{"label", "accept": [...], "why", "wrong"?: [{"is": [...], "why"}]}]}: short typed answers. "___" in the label = where the answer goes. Capitals, quotes, "$", and "()" do not matter; list the other forms a careful learner may type. wrong = a likely mistake with its own explanation.
3. match {"hint", "pairs": [{"left", "right", "why"}]}: 2-8 pairs. Two pairs may share the same right side.
4. order {"hint", "items": [in the right order], "why"}: 3-8 items, only when exactly one order is right.
5. write {"words": minimum, "criteria": [{"name", "need": [[...], [...]], "tip"}], "model", "why"}: a short English answer checked by a rubric.
   - need: EVERY group must appear in the text, and ANY term of a group will do. "expir*" matches expire, expires, expiration. Terms match whole words.
   - One criterion per thing a good answer says: the function, its purpose, the condition, the reason. Fill each group with the different words honest learners use; think of ten ways to say it.
   - tip: shown when the criterion is not met. Point at what is missing without writing the sentence.
   - At least one criterion must need something found in the documentation: text copied from the task must not pass.
   - model: your own good answer. It must meet every criterion. The learner sees it after passing, or when they ask.
hint, tip and why are rich Arabic (same rules as every explanation). hint appears after a wrong try: where to look, never the answer.

Good labs: wrong options are real beginner mistakes, not silly ones; the decision depends on a condition written in the task; at least one question can only be answered by someone who opened the page.
To edit: get_content, change the object, send all of it again with the same id. Rewriting an explanation or moving a question keeps learners' answers; changing what a question asks makes it a new one.`;
