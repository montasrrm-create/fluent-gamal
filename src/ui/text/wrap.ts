// Wrap one run in <bdi>, keeping the HTML well nested: tags whose partner is outside the run are closed before the
// isolate and opened again inside it.
import { isTagMark } from "./chars";
import type { TagTable } from "./tags";

/** which characters are tags that open AND close inside this run */
function pairedInside(c: string[], tags: TagTable): boolean[] {
  const inside = new Array<boolean>(c.length).fill(false), stack: number[] = [];
  c.forEach((x, i) => {
    if (!isTagMark(x)) return;
    if (!tags.of(x).close) { stack.push(i); return; }
    for (let j = stack.length - 1; j >= 0; j--) {
      const at = stack[j] ?? 0;
      if (tags.of(c[at] ?? "").name !== tags.of(x).name) continue;
      inside[i] = inside[at] = true;
      stack.length = j;
      return;
    }
  });
  return inside;
}

export function wrapRun(run: string, tags: TagTable): string {
  const c = run.split(""), inside = pairedInside(c, tags);
  const trims = (i: number) => (isTagMark(c[i]) && !inside[i]) || /[\s\uE015]/.test(c[i] ?? "");
  let a = 0, b = c.length;
  while (a < b && trims(a)) a++;
  while (b > a && trims(b - 1)) b--;
  if (a >= b) return run;
  const lone = c.slice(a, b).filter((x, i) => isTagMark(x) && !inside[a + i]);
  const closers = lone.filter(x => tags.of(x).close), openers = lone.filter(x => !tags.of(x).close);
  return c.slice(0, a).join("")
    + closers.join("") + "<bdi>" + [...closers].reverse().map(x => tags.opener(x)).join("")
    + c.slice(a, b).join("")
    + [...openers].reverse().map(x => `</${tags.of(x).name}>`).join("") + "</bdi>" + openers.join("")
    + c.slice(b).join("");
}
