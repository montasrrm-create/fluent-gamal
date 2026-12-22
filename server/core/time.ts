/** every stored moment is this text, so it sorts and compares correctly in any database */
export const nowIso = (): string => new Date().toISOString();
