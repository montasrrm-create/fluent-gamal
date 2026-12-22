// What a wrong or skipped answer keeps, so review can ask it again without opening its lesson. The same shape the old
// app saved under S.mist, so mistakes made before the move are still asked. `src` = where it came from (lesson title).
interface Common { why?: string | undefined; src?: string | undefined }

/** pick the right option; `ar` = the Arabic instruction, `q` = the question or a sentence with "___" */
export interface McqMistake extends Common {
  t: "mcq"; ar: string; q: string; opts: string[]; a: string;
  /** English to say aloud with the answer; `listen` = it IS the question (the text is not shown before answering) */
  say?: string | undefined; listen?: 1 | undefined;
  /** a reading passage shown above the question */
  text?: string | undefined;
}
/** rebuild the English sentence from its Arabic meaning */
export interface OrderMistake extends Common { t: "order"; en: string; ar: string }
/** say the sentence aloud */
export interface SayMistake extends Common { t: "say"; en: string }

export type Mistake = McqMistake | OrderMistake | SayMistake;

/** one saved entry: `id` is its place inside the lesson, like "g:2" (kind letter : item) */
export interface SavedMistake { id: string; mistake: Mistake }
