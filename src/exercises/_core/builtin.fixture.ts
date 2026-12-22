// Tests only: every built-in lesson as it is written in content/lessons/ (the authoring format).
const files = import.meta.glob<Record<string, unknown>>("../../../content/lessons/*.json", { eager: true, import: "default" });

export const builtinLessons = (): Record<string, unknown>[] => Object.values(files);
