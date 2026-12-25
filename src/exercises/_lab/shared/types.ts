// A lab («تطبيق عملي»): a realistic task solved step by step from a real reference (documentation). The learner reads the
// source itself; the lab asks, checks with fixed rules and explains. Shared with the server, which checks every upload
// with the same rules (server/modules/authoring/lab.ts). Plain types: no dependency.

/** what a step trains; the end screen and the labs list say which ones are still weak */
export const SKILLS = ["understand", "find", "extract", "code", "decide", "explain"] as const;
export type Skill = (typeof SKILLS)[number];

/** Rich Arabic everywhere a field is called `why`, `hint` or `tip`. All feedback is written by the author, never generated. */
interface Ask { q: string }
/** one right option: a tap answers. Two or more: tick all that apply, then check. Every option says why it is right or wrong */
export interface ChoiceQ extends Ask { type: "choice"; options: { text: string; right?: boolean; why: string }[] }
/** a form: one short answer per row. `wrong` = a typical wrong answer with its own explanation */
export interface FieldsQ extends Ask { type: "fields"; hint: string; fields: { label: string; accept: string[]; why: string; wrong?: { is: string[]; why: string }[] }[] }
export interface MatchQ extends Ask { type: "match"; hint: string; pairs: { left: string; right: string; why: string }[] }
/** `items` in the right order */
export interface OrderQ extends Ask { type: "order"; hint: string; items: string[]; why: string }
/** writing, checked by a rubric. `need`: every group must appear, any term of a group will do; "schedul*" = any ending */
export interface WriteQ extends Ask { type: "write"; words: number; criteria: { name: string; need: string[][]; tip: string }[]; model: string; why: string }
export type Question = ChoiceQ | FieldsQ | MatchQ | OrderQ | WriteQ;
export type QuestionType = Question["type"];

export interface Link { label: string; url: string }
export interface Step {
  skill: Skill;
  title: string;
  /** what to do in this step */
  lead: string;
  /** the pages to open for this step */
  links?: Link[];
  /** a short excerpt of the source, never the whole page */
  quote?: string;
  code?: string;
  /** the lesson that teaches this skill, offered when it stays weak */
  lesson?: string;
  questions: Question[];
}
export interface Lab {
  id: string;
  ar: string;
  lvl: string;
  min: number;
  intro: string;
  /** the job, in English, as a client or a team lead would write it */
  task: { title: string; text: string };
  words?: { en: string; ar: string }[];
  sources: Link[];
  /** "YYYY-MM-DD": the day the answers were checked against the sources */
  checked: string;
  steps: Step[];
}

/** choice: option numbers (single choice: every pick, the last one counts) · fields: texts · match/order: item per place · write: text */
export type Answer = string | (number | null)[] | string[];
