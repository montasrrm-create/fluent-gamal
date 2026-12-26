// Is this a whole English sentence (it keeps its own final mark), or a name, a term, a button ("Create new project")?
// ONE copy for the app's text engine (src/ui/text/sentence.ts) and the server's rule W6 (it drops the «.»/«:» after a short
// English ending of an Arabic line): tools/gen-registry.mjs copies this file to the server. Pure: no imports.

const OPENING = /^(?:We|You|He|She|It|They|This|That|There|What|Who|Why|How|Are|Is|Do|Does|Did|Can|Could|Will|Would)$/;
const VERB = /(?<![\p{L}\d/\\.@_-])(?:I|you|he|she|it|we|they|is|are|was|were|am|does|did|has|had|have|will|would|can|could|should|must|\p{L}+['’](?:s|re|m|ll|ve|d|t))(?![\p{L}\d/\\@_-])/u;

/** a capital, at least `min` words, two of them lowercase, and a pronoun or a helping verb, or a full stop inside it already */
export function isEnglishSentence(said: string, min: number): boolean {
  const words = said.replace(/^["“]/, "").match(/[\p{L}\d][\p{L}\d'’]*/gu) ?? [], first = words[0] ?? "";
  if (words.length < min || !/^\p{Lu}/u.test(first) || words.filter(w => /^\p{Ll}/u.test(w)).length < 2) return false;
  return /[a-z][.!?] \p{Lu}/u.test(said) || OPENING.test(first) || VERB.test(said);
}
