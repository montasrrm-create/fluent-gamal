// The built-in lessons, grammar units, tracks and level test, read from content/ (the single source).
import { readFileSync } from "node:fs";

const read = path => JSON.parse(readFileSync(new URL(`../../content/${path}`, import.meta.url), "utf8"));

/** lessons and units come in the order learners get them (content/order.json) */
export function loadBuiltins() {
  const order = read("order.json");
  return {
    TRACKS: read("tracks.json"),
    LESSONS: order.lessons.map(id => read(`lessons/${id}.json`)),
    GRAMMAR: order.grammar.map(id => read(`grammar/${id}.json`)),
    PLACEMENT: read("placement.json"),
  };
}
