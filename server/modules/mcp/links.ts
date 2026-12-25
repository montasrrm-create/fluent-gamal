import type { Kind } from "../authoring/index.ts";

export const publicUrl = (origin: string, kind: Kind, id: string): string => `${origin}/${{ lesson: "lesson.html?id=", grammar: "grammar.html?u=", article: "read.html?id=", lab: "lab.html?id=" }[kind]}${id}`;
export const previewUrl = (origin: string, kind: Kind, id: string): string => `${publicUrl(origin, kind, id)}&preview=1`;
