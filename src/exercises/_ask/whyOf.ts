// «ليه؟» of a saved mistake: kept with it, or (mistakes saved before explanations existed) looked up in the lesson or
// unit it came from. Keys: "L:<lesson>:<letter>:<index>" and "G:<unit>:<index>".
import type { Mistake } from "@schema/mistake";
import type { Content } from "@services/content/content";
import { loadUnit } from "../_drill/loadUnit";
import { kindOf, playsOf } from "../_player/StepPlayer";
import { loadLesson } from "../loadLesson";

const TYPE: Record<string, string> = { g: "gaps", q: "quiz", o: "order", t: "translate" };

export async function whyOf(content: Content, key: string, m: Mistake): Promise<string | undefined> {
  if (m.why) return m.why;
  const [from, id = "", a = "", b = ""] = key.split(":");
  if (from === "G") {
    const u = await loadUnit(content, id);
    return u.ok ? u.unit.items[Number(a)]?.why : undefined;
  }
  const type = TYPE[a], kind = type ? kindOf(type) : undefined;
  if (from !== "L" || !kind) return undefined;
  const l = await loadLesson(content, id);
  const data = l.ok ? l.lesson.steps.find(s => s.type === type)?.data : undefined;
  const play = data === undefined ? undefined : playsOf(kind, data)[Number(b)];
  return play && kind.why?.(play.item);
}
