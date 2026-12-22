// ===== uploaded (AI-authored) content from /api/content/* =====
// Built-in lessons/grammar in data/*.js are the free plan. Uploaded items are listed from the public catalog;
// their bodies are fetched per item, and the server only sends Pro bodies to Pro accounts.
// Admin preview of drafts: open a page once with ?key=<admin key> (remembered on this browser), then &preview=1.
const CONTENT = (()=>{
  const AK = "fluent_admin_key";
  const qs = new URLSearchParams(location.search);
  if (qs.get("key")){                                 // keep the key off the address bar / history
    try{ localStorage.setItem(AK, qs.get("key")); }catch(e){}
    qs.delete("key"); history.replaceState(null, "", location.pathname + (qs.toString() ? "?" + qs : "") + location.hash);
  }
  const preview = qs.get("preview") === "1";
  const adminKey = ()=>{ try{ return localStorage.getItem(AK) || ""; }catch(e){ return ""; } };

  // cloud.js is a module that loads after the classic scripts: wait for its first report (or give up → guest)
  let cloudSeen = false;
  document.addEventListener("cloud-change", ()=>{ cloudSeen = true; });
  const cloudReady = (ms = 6000)=>new Promise(res=>{
    if (cloudSeen) return res();
    const t = setTimeout(res, ms);
    document.addEventListener("cloud-change", ()=>{ clearTimeout(t); res(); }, {once: true});
  });
  const headers = ()=>{ const h = {}, C = window.CLOUD;
    if (C && C.token) h.authorization = "Bearer " + C.token;
    if (preview && adminKey()) h["x-admin-key"] = adminKey();
    return h; };

  const snap = acctSnap();
  const st = {items: [], plan: snap && snap.plan || "guest", loaded: false};   // last confirmed plan: Pro stays open, no lock flash
  let planFor;
  async function refreshPlan(){
    const C = window.CLOUD, uid = C && C.user ? C.user.uid : null;
    if (!C || !C.ready) return false;               // sign-in not known yet (or its script failed): keep the last confirmed plan
    if (uid === planFor) return false;
    planFor = uid;
    if (!uid || !C.token){ st.plan = "guest"; return true; }
    try{ const r = await fetch("/api/content/me", {headers: {authorization: "Bearer " + C.token}});
      if (r.ok){ st.plan = (await r.json()).plan || "free"; acctSet(uid, "plan", st.plan); }
      else if (st.plan === "guest") st.plan = "free"; }        // server hiccup: keep the last known plan
    catch(e){ if (st.plan === "guest") st.plan = "free"; }
    return true;
  }
  const emit = ()=>document.dispatchEvent(new Event("content-change"));
  /** tracks the owner created on the server (create_track) join the built-in TRACKS (data/tracks.js); built-in ids always win */
  function addTracks(list){
    list.forEach(t=>{ if (t && t.id && t.name && !TRACKS.some(x=>x.id === t.id))
      TRACKS.push({id: t.id, name: t.name, desc: t.desc || "", color: t.color || "#9FA8FF", icon: t.icon || "", emoji: ""}); });
  }
  /** catalog + plan; fires "content-change" when something to draw changed */
  async function load(){
    try{ const r = await fetch("/api/content/catalog"), j = r.ok ? await r.json() : {}; st.items = j.items || []; addTracks(j.tracks || []); }catch(e){ st.items = []; }
    st.loaded = true; emit();
    await cloudReady(); if (await refreshPlan()) emit();
  }
  document.addEventListener("cloud-change", async ()=>{ if (st.loaded && await refreshPlan()) emit(); });

  const locked = it=>it.tier === "pro" && st.plan !== "pro";
  /** published uploaded lessons of a track, shaped like built-in lessons (+ tier, locked) */
  const lessonsOf = track=>st.items.filter(i=>i.kind === "lesson" && i.track === track)
    .map(i=>({id: i.id, ar: i.title, lvl: i.level, min: i.minutes, tier: i.tier, locked: locked(i)}));
  const grammarItems = ()=>st.items.filter(i=>i.kind === "grammar").map(i=>({...i, locked: locked(i)}));
  const tierOf = id=>{ const i = st.items.find(x=>x.id === id); return i ? i.tier : null; };

  /** one item body → {data,...} or {error: "not_found" | "sign_in" | "pro_required" | "offline"} */
  async function item(id){
    await cloudReady();
    try{
      const r = await fetch("/api/content/item/" + encodeURIComponent(id), {headers: headers()});
      const j = await r.json().catch(()=>({}));
      if (r.ok && j.data) return j;
      const err = j.error || (r.status === 404 ? "not_found" : "offline");
      // signed in on this device but the sign-in service did not load: that's a connection problem, not "sign in"
      if (err === "sign_in" && !(window.CLOUD && CLOUD.ready) && acctSnap()) return {error: "offline"};
      return {error: err};
    }catch(e){ return {error: "offline"}; }
  }
  /** fetch every published grammar unit this user may open into GRAMMAR (so stars, mix, drills just work) */
  async function loadGrammar(){
    if (!st.loaded) await load(); else await cloudReady();
    const want = grammarItems().filter(u=>!u.locked && !GRAMMAR.some(g=>g.id === u.id));
    const got = await Promise.all(want.map(u=>item(u.id)));
    got.forEach(j=>{ if (j.data && !GRAMMAR.some(g=>g.id === j.data.id)) GRAMMAR.push(j.data); });
    return got.length;
  }

  const badge = lock=>`<span class="lvbadge pro-badge">${lock ? ic("lock") : ""}<span>Pro</span></span>`;
  /** locked / missing state for a lesson or grammar unit (kind: "lesson" | "grammar") */
  function lockedHTML(err, kind = "lesson"){
    if (window.logErr && err !== "sign_in" && err !== "pro_required") logErr(kind + "_" + err, location.search.replace(/[?&]key=[^&]*/, ""));
    const what = kind === "lesson" ? "الدرس ده" : "التمرين ده";
    const back = kind === "lesson" ? `<a class="secondary" href="index.html">${ic("house")}<span>الرئيسية</span></a>` : `<a class="secondary" href="grammar.html">${ic("dumbbell")}<span>كل القواعد</span></a>`;
    if (err === "not_found") return `<div class="card empty-state fade-in"><div class="badge-ic">${ic("search")}</div><h2>${what} مش موجود</h2>
      <p class="muted">يمكن اللينك قديم أو المحتوى اتشال.</p><div class="sec-actions">${back}</div></div>`;
    if (err === "offline") return `<div class="card empty-state fade-in"><div class="badge-ic">${ic("cloud")}</div><h2>مش قادرين نجيب ${what}</h2>
      <p class="muted">اتأكد من النت وجرّب تاني.</p><div class="btn-row"><button class="primary" data-retry>${ic("rotate-ccw")}<span>جرّب تاني</span></button>${back}</div></div>`;
    const guest = err === "sign_in";
    return `<div class="card empty-state locked fade-in"><div class="badge-ic">${ic("lock")}</div><h2>${what} من خطة Pro</h2>
      <p class="muted">${guest ? "سجّل دخول الأول، وهنشوف خطتك." : "اشترك في Pro عشان تفتح المحتوى الجديد. مسارك المجاني شغال عادي."}</p>
      <div class="btn-row">${guest ? `<button class="primary" data-signin>${ic("cloud")}<span>سجّل دخول</span></button>` : `<a class="primary" href="profile.html#pro">${ic("sparkles")}<span>اشترك في Pro</span></a>`}${back}</div></div>`;
  }
  function wireLocked(el){
    const s = el.querySelector("[data-signin]"), r = el.querySelector("[data-retry]");
    if (s) s.onclick = ()=>signInSheet();
    if (r) r.onclick = ()=>location.reload();
    if (s) document.addEventListener("cloud-change", ()=>{ if (window.CLOUD && CLOUD.user) location.reload(); });
  }
  // tiny style for the Pro badge (kept here so css/style.css stays untouched; move it there when convenient)
  const css = document.createElement("style");
  css.textContent = ".pro-badge{display:inline-flex;align-items:center;gap:3px}.pro-badge .ic{width:11px;height:11px}";
  document.head.append(css);

  return {state: st, load, item, loadGrammar, lessonsOf, grammarItems, tierOf, badge, lockedHTML, wireLocked, preview};
})();
