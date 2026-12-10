// ===== personal path: the one thing "كمّل" opens next =====
// Lessons from the learner's interests at their CEFR level, with that level's grammar units woven in
// (grammar is part of the path, not a separate place), then the next level up, then everything else.
// Uploaded items (js/content.js) join the path only when this user may open them: free ones for everyone,
// Pro ones for Pro accounts. Free users get at most a gentle teaser card, never a locked step.
const PATH_EVERY = 2;   // one grammar unit after every 2 lessons
const lvOf = x=>x.level || x.lvl || "B1";
const hasContent = ()=>typeof CONTENT !== "undefined";

// learners who had progress before onboarding existed skip it: interests = tracks they played, level = what they did most
(function inferProfile(){
  if (S.profile && S.profile.onb) return;
  const done = Object.keys(S.done || {}).map(lessonById).filter(Boolean);
  if (!done.length && !(S.xp > 0)) return;
  const cnt = {}; done.forEach(l=>{ cnt[lvOf(l)] = (cnt[lvOf(l)]||0) + 1; });
  const level = Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a] || CEFR.indexOf(b)-CEFR.indexOf(a))[0] || "A2";
  const ints = [...new Set(done.map(l=>l.id.split("-")[0]))];
  S.profile = Object.assign({}, S.profile, {interests: ints.length ? ints : safeTracks(), level, onb: 1, inferred: 1, at: Date.now()});
  saveS();
})();
function needsOnboarding(){ return !(S.profile && S.profile.onb); }
/** the default set of tracks: everything except explicit (+18) ones, which only an explicit choice adds */
function safeTracks(){ return TRACKS.filter(t=>!t.explicit).map(t=>t.id); }
function interests(){ const i = S.profile && S.profile.interests; return i && i.length ? i : safeTracks(); }

/** every lesson the user can open: built-ins in recommended order, then uploaded ones they may open */
function allLessons(withLocked){
  const seen = new Set(), out = [];
  [...ORDER.map(lessonById), ...LESSONS].forEach(l=>{ if (l && !seen.has(l.id)){ seen.add(l.id); out.push({id:l.id, ar:l.ar, level:lvOf(l), min:l.min, track:l.id.split("-")[0]}); } });
  if (hasContent()) TRACKS.forEach(t=>CONTENT.lessonsOf(t.id).forEach(l=>{ if (!seen.has(l.id) && (withLocked || !l.locked)){ seen.add(l.id);
    out.push({id:l.id, ar:l.ar, level:l.lvl || "B1", min:l.min, track:t.id, tier:l.tier, locked:l.locked, remote:1}); } }));
  return out;
}
function allUnits(withLocked){
  const out = GRAMMAR.map(u=>({id:u.id, ar:u.ar, level:lvOf(u), track:u.t}));
  if (hasContent()) CONTENT.grammarItems().forEach(i=>{ if (!out.some(u=>u.id === i.id) && (withLocked || !i.locked))
    out.push({id:i.id, ar:i.title, level:i.level || "B1", track:i.track, tier:i.tier, locked:i.locked, remote:1}); });
  return out;
}
/** the learner's level, moved to the nearest level we actually have content for (A1 → lowest available) */
function startLevel(){
  const have = [...new Set([...allLessons(), ...allUnits()].map(x=>x.level))].sort((a,b)=>CEFR.indexOf(a)-CEFR.indexOf(b));
  const want = (S.profile && S.profile.level) || "A2";
  if (!have.length || have.includes(want)) return want;
  return have.find(l=>CEFR.indexOf(l) >= CEFR.indexOf(want)) || have[have.length-1];
}
const gramDone = id=>!!(S.gram && S.gram[id] && S.gram[id].rounds);
function pathList(){
  const ints = interests(), ls = allLessons(), us = allUnits(), start = CEFR.indexOf(startLevel());
  const levels = [...CEFR.slice(start), ...CEFR.slice(0, start).reverse()];
  const out = [], used = new Set();
  const L = l=>({kind:"lesson", id:l.id, title:l.ar, level:l.level, track:l.track, min:l.min || 8, tier:l.tier, done:!!S.done[l.id]});
  const G = u=>({kind:"gram", id:u.id, title:u.ar, level:u.level, track:u.track, min:4, tier:u.tier, done:gramDone(u.id)});
  levels.forEach(lv=>{
    const lessons = ls.filter(l=>l.level === lv && ints.includes(l.track));
    const units = us.filter(u=>u.level === lv).sort((a,b)=>(ints.includes(b.track) ? 1 : 0) - (ints.includes(a.track) ? 1 : 0));
    let gi = 0;
    lessons.forEach((l, k)=>{ out.push(L(l)); used.add(l.id);
      if ((k+1) % PATH_EVERY === 0 && gi < units.length){ out.push(G(units[gi])); used.add(units[gi++].id); } });
    units.slice(gi).forEach(u=>{ out.push(G(u)); used.add(u.id); });
  });
  // then the other tracks, so the path never runs dry while there is content left (never an explicit track nobody chose)
  const optIn = l=>ints.includes(l.track) || !isExplicit(trackOf(l.id));
  levels.forEach(lv=>ls.filter(l=>l.level === lv && !used.has(l.id) && optIn(l)).forEach(l=>{ out.push(L(l)); used.add(l.id); }));
  return out;
}
/** next step: an unfinished lesson/unit the learner was in the middle of comes first */
function pathNext(){
  const c = S.cur;
  if (c && c.k === "l" && !S.done[c.id]){
    const l = allLessons().find(x=>x.id === c.id);
    if (l) return {kind:"lesson", id:l.id, title:l.ar, level:l.level, track:l.track, min:l.min || 8, step:c.step || 0, resume:1};
  }
  if (c && c.k === "g" && !gramDone(c.id)){
    const u = allUnits().find(x=>x.id === c.id);
    if (u) return {kind:"gram", id:u.id, title:u.ar, level:u.level, track:u.track, min:4, resume:1};
  }
  return pathList().find(x=>!x.done) || null;
}
// "from=path" / "go=1" mark a step opened from the personal path: only those move the home "كمّل" (S.cur). A lesson opened
// from the profile, topics or a link keeps its own step on this device but never takes over the path's place.
function pathHref(x){ return !x ? "index.html" : x.kind === "lesson" ? "lesson.html?id=" + encodeURIComponent(x.id) + "&from=path" : "grammar.html?u=" + encodeURIComponent(x.id) + "&go=1"; }
/** how far the learner is through their own level (for the home card and the "level finished" milestone) */
function levelProgress(lv = startLevel()){
  const items = pathList().filter(x=>x.level === lv && (x.kind === "gram" || interests().includes(x.track)));
  return {lv, total: items.length, done: items.filter(x=>x.done).length};
}
/** Pro items the free user would get at their level (teaser only; never part of the free path) */
function proTeaser(){
  if (!hasContent() || CONTENT.state.plan === "pro") return 0;
  const ints = interests();
  return [...allLessons(true), ...allUnits(true)].filter(x=>x.locked && x.tier === "pro" && (ints.includes(x.track) || !isExplicit(TRACKS.find(t=>t.id === x.track)))).length;
}
