// Where the learner stopped. S.cur (synced) = the step of the personal path they are in the middle of; "fluent_pos_<id>"
// (this device) = the screen of any other lesson. The same keys as the old app.
import type { Store } from "../contracts";
import type { State } from "./state";

const posKey = (id: string) => `fluent_pos_${id}`;
const isAt = (s: State, kind: "l" | "g", id: string) => s.cur?.["k"] === kind && s.cur["id"] === id;

export const isCurrentLesson = (s: State, id: string): boolean => isAt(s, "l", id);

export function lessonPlace(s: State, store: Store, id: string): number {
  const step = isAt(s, "l", id) ? s.cur?.["step"] : store.read(posKey(id));
  return typeof step === "number" && step > 0 ? step : 0;
}
export const saveLessonPlace = (store: Store, id: string, step: number): void => { store.write(posKey(id), step); };
export const forgetLessonPlace = (store: Store, id: string): void => { store.remove(posKey(id)); };

export const enterLesson = (s: State, id: string, step: number, at: number): State => ({ ...s, cur: { k: "l", id, step, at } });
export const enterUnit = (s: State, id: string, at: number): State => ({ ...s, cur: { k: "g", id, at } });
export const leaveUnit = (s: State, id: string): State => (isAt(s, "g", id) ? { ...s, cur: null } : s);
