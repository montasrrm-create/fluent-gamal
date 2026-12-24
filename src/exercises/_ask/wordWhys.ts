// «ليه؟» of a review word. A word joins review when its lesson is finished, so its explanation is in one of the finished
// lessons: looked up from the newest, each lesson read once. No explanation there, or offline → undefined.
import type { Content } from "@services/content/content";
import { kindOf, playsOf } from "../_player/StepPlayer";
import { loadLesson } from "../loadLesson";

async function whysIn(content: Content, id: string): Promise<Map<string, string>> {
  const l = await loadLesson(content, id), kind = kindOf("words"), out = new Map<string, string>();
  const step = l.ok ? l.lesson.steps.find(s => s.type === "words") : undefined;
  for (const p of kind && step ? playsOf(kind, step.data) : []) {
    const why = kind?.why?.(p.item);
    if (why) out.set(p.key, why);      // the key of a word is the word itself (words/kind.ts)
  }
  return out;
}

/** `done`: finished lessons, oldest first */
export function wordWhys(content: Content, done: readonly string[]): (word: string) => Promise<string | undefined> {
  const read = new Map<string, Promise<Map<string, string>>>();
  return async word => {
    for (const id of [...done].reverse()) {
      if (!read.has(id)) read.set(id, whysIn(content, id));
      const why = (await read.get(id))?.get(word.toLowerCase());
      if (why) return why;
    }
    return undefined;
  };
}
