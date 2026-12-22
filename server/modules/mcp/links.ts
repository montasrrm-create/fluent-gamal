import type { Kind } from "../authoring/index.ts";

export const publicUrl = (origin: string, kind: Kind, id: string): string => kind === "lesson" ? `${origin}/lesson.html?id=${id}` : `${origin}/grammar.html?u=${id}`;
export const previewUrl = (origin: string, kind: Kind, id: string): string => `${publicUrl(origin, kind, id)}&preview=1`;
