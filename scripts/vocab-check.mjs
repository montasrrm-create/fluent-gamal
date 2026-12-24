// Vocabulary check: finds words and phrasal verbs a learner may NOT know and cannot see the meaning of.
// Gamal (2026-12-10): harder words (B1+, B2…) are welcome, but the learner must always be able to see the translation,
// and a phrasal verb is a NEW word even when the verb and the particle are both known ("give up", "figure out").
//
// A word is fine when it is common enough for the lesson's level (scripts/data/word-zipf.json: wordfreq Zipf scores,
// generated once from the wordfreq package's English list) OR it is covered: a lesson word (words) or a gloss entry,
// in the story as a tappable link, and anywhere else in the lesson by being in words/gloss.
//
// Usage: node scripts/vocab-check.mjs                       built-in lessons (content/)
//        node scripts/vocab-check.mjs ../content-sl ...     uploaded lesson folders (*.json)
//        add --json for machine output, --track br to filter built-ins
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadBuiltins } from "./lib/builtins.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const ZIPF = JSON.parse(fs.readFileSync(path.join(here, "data", "word-zipf.json"), "utf8"));
// minimum frequency a word needs to count as known at each level (Zipf: 6 = "the", 4 ≈ once per 100k words)
export const KNOWN_AT = { A1: 4.8, A2: 4.3, B1: 4.0, B2: 3.7, C1: 3.5 };
// everyday words the frequency list under-rates, Egyptian words, and the app's own terms: known to our learners.
// Extend it with judgment (one word per line, # comments) — never to hide a word a learner would really not know.
const KNOWN = new Set(fs.readFileSync(path.join(here, "data", "vocab-known.txt"), "utf8").split(/\r?\n/).map(l => l.replace(/#.*/, "").trim().toLowerCase()).filter(Boolean));

const PARTICLES = ["up", "out", "off", "down", "over", "away", "back", "in", "on", "through", "around", "round", "into", "along", "apart", "about", "across", "ahead", "behind", "by", "forward", "after", "for"];
// verbs that make phrasal verbs; "in/on/for/after/by/about/into" only count with the verbs that really pair with them
const PV_VERBS = "act add ask back bail beat black blow boil break bring brush build burn butt call calm carry catch cheer chew chill chip clean clear close come cool count cover crack cross cut deal die dig do dress drag draw drink drive drop dry ease eat end even face fall figure fill find fit fix flip follow fool freak get give go grow hand hang head hear help hit hold hook hurry jump keep kick knock laugh lay lead leave let lie light line live lock log look make mess miss mix move nod note open pass pay phase pick pile pin play plug point pop pull put reach read rip roll rule run rush scale screw sell send set settle shake shoot show shut sign single sit size skip slip slow sneak sort speak spell split stand start stay step stick stir sum switch take talk tear tell think throw tick tie tone top track trip try turn use wake walk warm wash watch wear weigh wind wipe work wrap write zone".split(" ");
const LOOSE = new Set(["in", "on", "for", "after", "by", "about", "into", "along", "across", "behind", "ahead", "forward", "through", "around", "round"]);
// verb + loose particle pairs that ARE phrasal verbs (everything else with a loose particle is just a preposition)
const LOOSE_OK = new Set(["break in", "break into", "fill in", "give in", "hand in", "log in", "move in", "sign in", "check in", "turn in", "drop in", "fit in", "cave in", "chip in", "put on", "try on", "carry on", "hold on", "move on", "come on", "catch on", "turn on", "log on", "pick on", "count on", "look for", "fall for", "stand for", "go for", "look after", "take after", "come by", "get by", "stand by", "come about", "bring about", "run into", "look into", "bump into", "come across", "get across", "get along", "go along", "fall behind", "go ahead", "look forward", "get through", "go through", "come around", "come round", "turn around", "mess around", "hang around", "look around", "show around", "think about"]);

const lc = s => s.toLowerCase();
function forms(w) {                       // the word and its likely base forms
  const out = new Set([w]);
  const add = x => x && x.length > 1 && out.add(x);
  if (w.endsWith("'s")) add(w.slice(0, -2));
  if (w.endsWith("ies")) add(w.slice(0, -3) + "y");
  if (w.endsWith("es")) add(w.slice(0, -2));
  if (w.endsWith("s")) add(w.slice(0, -1));
  if (w.endsWith("ied")) add(w.slice(0, -3) + "y");
  if (w.endsWith("ed")) { add(w.slice(0, -2)); add(w.slice(0, -1)); if (/(.)\1ed$/.test(w)) add(w.slice(0, -3)); }
  if (w.endsWith("ing")) { add(w.slice(0, -3)); add(w.slice(0, -3) + "e"); if (/(.)\1ing$/.test(w)) add(w.slice(0, -4)); }
  if (w.endsWith("ly")) { add(w.slice(0, -2)); add(w.slice(0, -2).replace(/i$/, "y")); }
  if (w.endsWith("er")) { add(w.slice(0, -2)); add(w.slice(0, -1)); }
  if (w.endsWith("est")) { add(w.slice(0, -3)); add(w.slice(0, -2)); }
  return [...out];
}
const IRREG = { went: "go", gone: "go", got: "get", gotten: "get", took: "take", taken: "take", came: "come", gave: "give", given: "give", made: "make", put: "put", ran: "run", set: "set", broke: "break", broken: "break", brought: "bring", caught: "catch", cut: "cut", dug: "dig", did: "do", done: "do", drew: "draw", drove: "drive", ate: "eat", fell: "fall", found: "find", grew: "grow", held: "hold", hit: "hit", hung: "hang", kept: "keep", knew: "know", laid: "lay", led: "lead", left: "leave", let: "let", lay: "lie", lit: "light", met: "meet", paid: "pay", read: "read", rode: "ride", rang: "ring", rose: "rise", said: "say", saw: "see", seen: "see", sold: "sell", sent: "send", shook: "shake", shot: "shoot", showed: "show", shown: "show", shut: "shut", sat: "sit", slept: "sleep", spoke: "speak", spoken: "speak", stood: "stand", stuck: "stick", swore: "swear", sworn: "swear", told: "tell", thought: "think", threw: "throw", thrown: "throw", tore: "tear", torn: "tear", woke: "wake", wore: "wear", worn: "wear", won: "win", wound: "wind", wrote: "write", written: "write", sped: "speed", spun: "spin", split: "split", blew: "blow", blown: "blow", bit: "bite", bitten: "bite", built: "build", burnt: "burn", dealt: "deal", dove: "dive", fed: "feed", felt: "feel", fought: "fight", fled: "flee", flew: "fly", froze: "freeze", hid: "hide", hurt: "hurt", lost: "lose", meant: "mean", quit: "quit", sank: "sink", slid: "slide", stole: "steal", struck: "strike", swept: "sweep", taught: "teach", understood: "understand", wept: "weep", is: "be", was: "be", were: "be", been: "be", am: "be", are: "be", has: "have", had: "have" };
const lemma = w => IRREG[w] || forms(w).find(f => PV_VERBS.includes(f)) || w;
// British spellings score ~0 in the list: also try the American form (practise → practice, colour → color, analyse → analyze)
const us = w => [w, w.replace(/ise(s|d)?$/, "ize$1").replace(/ising$/, "izing").replace(/yse(s|d)?$/, "yze$1").replace(/ysing$/, "yzing").replace(/our(s|ful|ed|ing)?$/, "or$1").replace(/^practis/, "practic").replace(/tre$/, "ter")];
const zipf = w => Math.max(...us(w).flatMap(forms).map(f => ZIPF[f] || 0), IRREG[w] ? ZIPF[IRREG[w]] || 0 : 0);

/** every English text of a lesson, labelled; story links are kept apart (they are covered by definition) */
function texts(L) {
  const out = [];
  const push = (where, t) => typeof t === "string" && t.trim() && out.push([where, t]);
  if (L.story) { push("story.title", L.story.title); push("story", L.story.text); }
  (L.note && L.note.ex || []).forEach((t, i) => push(`note.ex[${i}]`, t));
  (L.words || []).forEach((w, i) => push(`words[${i}] example`, w[2]));
  (L.gaps || []).forEach((g, i) => push(`gaps[${i}]`, String(g[0]).replace("___", g[1])));
  (L.quiz || []).forEach((q, i) => { push(`quiz[${i}]`, q[0]); (q[1] || []).forEach((o, k) => push(`quiz[${i}] option ${k}`, o)); });
  (L.order || []).forEach((o, i) => push(`order[${i}]`, typeof o === "string" ? o : Array.isArray(o) ? o[0] : o && o.en));
  (L.translate || []).forEach((t, i) => push(`translate[${i}]`, t.en));
  (L.shadow || []).forEach((t, i) => push(`shadow[${i}]`, t.en ?? t));
  if (L.mission) push("mission", L.mission[0]);
  return out;
}

export function checkLesson(L) {
  const lvl = (L.lvl || L.level || "B1").slice(0, 2), known = KNOWN_AT[lvl] || 4.3;
  const keys = [...(L.words || []).map(w => w[0]), ...(L.gloss || []).map(g => g[0])].map(lc);
  const keyWords = new Set(keys.flatMap(k => k.split(/[^a-z']+/)).filter(Boolean).flatMap(forms));
  const keyPhrases = keys.map(k => k.replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " ").trim());
  keyPhrases.push(...keyPhrases.map(k => k.replace(/ (it|them|him|her|me|us|you|this|that|things|everything) / , " ")));
  // names: words that start with a capital letter mid-sentence anywhere in the lesson
  const names = new Set();
  for (const [, t] of texts(L)) for (const m of t.replace(/\[[^\]]*\]/g, " ").matchAll(/\b([A-Z][a-zA-Z]+)(?:'s)?\b/g)) {
    const w = lc(m[1]); if ((ZIPF[w] || 0) < 3.2 || new RegExp(`[^.!?"\\n]\\s+${m[1]}\\b`).test(t)) names.add(w); }
  const hard = new Map(), pvs = new Map();
  const note = (map, k, where) => { if (!map.has(k)) map.set(k, new Set()); map.get(k).add(where); };
  for (const [where, raw] of texts(L)) {
    const t = raw.replace(/\[[^\]]*\]/g, " ¦ ");   // linked words are covered; the gap stops phrase matching across them
    const toks = [...t.matchAll(/[A-Za-z]+(?:'[a-z]+)?|¦/g)].map(m => m[0]);
    toks.forEach((tok, i) => {
      if (tok === "¦") return;
      const w = lc(tok).replace(/'s$/, "");
      if (names.has(w) || KNOWN.has(w) || forms(w).some(f => KNOWN.has(f))) return;
      if (w.length > 2 && zipf(w) < known && !forms(w).some(f => keyWords.has(f))) note(hard, w, where);
      // phrasal verb: verb (any form) + particle, right after it or after one short object word ("figure it out")
      const v = lemma(w);
      if (!PV_VERBS.includes(v)) return;
      for (const gap of [1, 2]) {
        const p = toks[i + gap]; if (!p || p === "¦") break;
        const part = lc(p);
        if (gap === 2 && !/^(it|them|him|her|me|us|you|this|that|things|everything)$/.test(lc(toks[i + 1]))) break;
        if (!PARTICLES.includes(part)) { if (gap === 1) continue; break; }
        const pv = `${v} ${part}`;
        if (LOOSE.has(part) && !LOOSE_OK.has(pv)) break;
        if (!keyPhrases.some(k => k.includes(pv) || k.includes(`${w} ${part}`))) note(pvs, pv, where);
        break;
      }
    });
  }
  return { id: L.id, lvl, hard: [...hard].map(([w, s]) => [w, [...s]]), phrasal: [...pvs].map(([w, s]) => [w, [...s]]) };
}

function main() {
  const args = process.argv.slice(2), json = args.includes("--json");
  const ti = args.indexOf("--track"), track = ti >= 0 ? args[ti + 1] : null;
  const dirs = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--track");
  let lessons = [];
  if (!dirs.length) lessons = loadBuiltins().LESSONS.filter(L => !track || L.id.split("-")[0] === track);
  for (const d of dirs) for (const f of fs.readdirSync(d).filter(f => /\.json$/.test(f)).sort()) {
    const L = JSON.parse(fs.readFileSync(path.join(d, f), "utf8"));
    if (L && L.story) lessons.push(L);
  }
  const res = lessons.map(checkLesson);
  if (json) { console.log(JSON.stringify(res, null, 1)); return; }
  let n = 0;
  for (const r of res) {
    if (!r.hard.length && !r.phrasal.length) continue;
    n++;
    console.log(`\n${r.id} (${r.lvl})`);
    if (r.phrasal.length) console.log("  phrasal verbs: " + r.phrasal.map(([w, s]) => `${w} [${s.join(", ")}]`).join("; "));
    if (r.hard.length) console.log("  above level:   " + r.hard.map(([w, s]) => `${w} [${s.join(", ")}]`).join("; "));
  }
  console.log(`\n${res.length - n}/${res.length} lessons clean`);
  process.exitCode = n ? 1 : 0;
}
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) main();
