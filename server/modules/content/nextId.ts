// The next free id of a numbered kind in a track: <track>-p07, -a02, -lab03. Grammar units have names, not numbers.
export const ID_PREFIX = { lesson: "p", article: "a", lab: "lab" } as const;
export function nextId(track: string, prefix: string, taken: string[]): string {
  const numbered = new RegExp(`^${track}-${prefix}(\\d+)$`), used = taken.flatMap(id => numbered.exec(id)?.[1] ?? []).map(Number);
  return `${track}-${prefix}${String(Math.max(0, ...used) + 1).padStart(2, "0")}`;
}
