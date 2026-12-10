// Progress merge for PUT /api/progress — the SAME function as mergeState() in js/common.js (keep both in sync).
// Guest progress merged into an account, or two devices saving the same account, never lose anything:
// union of finished lessons, max XP, newest SRS answer, mistakes / profile / resume point by last edit.
export function mergeState(a, b){
  if (!b) return a; if (!a) return b;
  const m = Object.assign({}, b, {goal: a.goal || b.goal, sound: a.sound !== undefined ? a.sound : b.sound, speed: a.speed || b.speed});
  m.xp = Math.max(a.xp||0, b.xp||0);
  m.done = Object.assign({}, a.done, b.done);
  m.missions = Object.assign({}, b.missions);
  for (const k in (a.missions||{})) if ((a.missions[k]||"").length > (m.missions[k]||"").length) m.missions[k] = a.missions[k];
  m.srs = Object.assign({}, b.srs);
  for (const k in (a.srs||{})){ const x = a.srs[k], y = m.srs[k];
    if (!y || (x.at && y.at ? x.at > y.at : x.box > y.box || (x.box === y.box && x.due > y.due))) m.srs[k] = x; }
  m.gram = Object.assign({}, b.gram);
  for (const u in (a.gram||{})){ const x = a.gram[u], y = m.gram[u];
    if (!y){ m.gram[u] = x; continue; }
    const bx = Object.assign({}, y.b); for (const i in x.b) bx[i] = Math.max(x.b[i], bx[i]||0);
    m.gram[u] = {b: bx, rounds: Math.max(x.rounds||0, y.rounds||0), best: Math.max(x.best||0, y.best||0)}; }
  const sa = a.streak||{}, sb = b.streak||{};
  m.streak = (sa.last||"") > (sb.last||"") ? sa : (sb.last||"") > (sa.last||"") ? sb : {last: sa.last||sb.last||null, count: Math.max(sa.count||0, sb.count||0)};
  const da = a.daily||{}, dbb = b.daily||{};
  m.daily = da.date === dbb.date ? {date: da.date, xp: Math.max(da.xp||0, dbb.xp||0)} : ((da.date||"") > (dbb.date||"") ? da : dbb);
  const later = (x, y)=>!x ? y : !y ? x : (x.at||0) >= (y.at||0) ? x : y;
  m.profile = later(a.profile, b.profile);
  m.cur = later(a.cur, b.cur);
  m.mist = Object.assign({}, b.mist);
  for (const k in (a.mist||{})) m.mist[k] = later(a.mist[k], m.mist[k]);
  m.cel = Object.assign({}, b.cel, a.cel);
  ["lvlSeen","ptsSeen"].forEach(k=>{ if (a[k] != null || b[k] != null) m[k] = Math.max(a[k]||0, b[k]||0); });
  if (a.goalHit || b.goalHit) m.goalHit = (a.goalHit||"") > (b.goalHit||"") ? a.goalHit : b.goalHit;
  delete m.celQ;
  return m;
}
