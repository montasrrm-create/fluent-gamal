// Downloads clips ahead of time, two at once, so a tap plays instantly. Nothing on "save data" connections.
import { ttsSplit } from "./text";

const AT_ONCE = 2;

export function createWarmer(load: (text: string) => Promise<unknown>, allowed: () => boolean): (texts: string[]) => void {
  const queue: string[] = [], asked = new Set<string>();
  let running = 0;
  const pump = () => {
    while (running < AT_ONCE && queue.length) {
      running++;
      void load(queue.shift() ?? "").finally(() => { running--; pump(); });
    }
  };
  return texts => {
    if (!allowed()) return;
    for (const t of texts.flatMap(ttsSplit)) if (!asked.has(t)) { asked.add(t); queue.push(t); }
    pump();
  };
}
