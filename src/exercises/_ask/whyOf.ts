// «ليه؟» of a saved mistake: kept with it, or (mistakes saved before explanations existed) looked up in the lesson or
// unit it came from. Keys: "L:<lesson>:<letter>:<index>" and "G:<unit>:<index>".
import type { Mistake } from "@schema/mistake";
import type { Content } from "@services/content/content";
import { loadUnit } from "../_drill/loadUnit";
import { kindOf, playsOf } from "../_player/StepPlayer";
import { loadLesson } from "../loadLesson";

const TYPE: Record<string, string> = { g: "gaps", q: "quiz", o: "order", t: "translate", s: "shadow" };

async function unitWhy(content: Content, id: string, index: number): Promise<string | undefined> {
  const u = await loadUnit(content, id);
  return u.ok ? u.unit.items[index]?.why : undefined;
}

async function lessonWhy(content: Content, id: string, type: string | undefined, index: number): Promise<string | undefined> {
  const kind = type ? kindOf(type) : undefined, l = kind && await loadLesson(content, id);
  const step = l?.ok ? l.lesson.steps.find(s => s.type === type) : undefined;
  const play = kind && step && playsOf(kind, step.data)[index];
  return play && kind.why?.(play.item);
}

export async function whyOf(content: Content, key: string, m: Mistake): Promise<string | undefined> {
  if (m.why) return m.why;
  const [from, id = "", a = "", b = ""] = key.split(":");
  if (from === "G") return unitWhy(content, id, Number(a));
  return from === "L" ? lessonWhy(content, id, TYPE[a], Number(b)) : undefined;
}
