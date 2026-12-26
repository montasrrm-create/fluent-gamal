// The id rules of lessons, grammar units and tracks: ONE copy for the app and the server.
// tools/gen-registry.mjs copies this file to server/modules/authoring/shared/_schema/ids.gen.ts (the server never
// imports src/). Before this file the two sides had their own copies, and the app refused "llm-p01", a lesson the
// server had accepted in a 3-letter track (docs/decisions/0009). Pure: no imports.

/** a track: lowercase letter, then 1 to 11 letters or digits ("hp", "st", "llm") */
export const TRACK = "[a-z][a-z0-9]{1,11}";
const SLUG = "[a-z0-9]+(?:-[a-z0-9]+)*";

export const TRACK_ID = new RegExp(`^${TRACK}$`);
/** any lesson the app may show: built-in "hp-01" or uploaded "llm-p01" */
export const LESSON_ID = new RegExp(`^${TRACK}-p?${SLUG}$`);
/** what an upload may use: "<track>-p<number or slug>", the track one of those that exist */
export const uploadedLessonId = (tracks: readonly string[]): RegExp => new RegExp(`^(?:${tracks.join("|")})-p${SLUG}$`);
/** any grammar unit the app may show: built-in "g-pres" or uploaded "g-p-mixed-cond" */
export const GRAMMAR_ID = new RegExp(`^g-${SLUG}$`);
/** what an upload may use */
export const UPLOADED_GRAMMAR_ID = new RegExp(`^g-p-${SLUG}$`);
