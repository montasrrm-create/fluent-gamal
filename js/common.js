// ===== shared state, XP, streak, TTS, speech recognition =====
const KEY = "fluent_v1";
const S = Object.assign(
  {xp:0, done:{}, streak:{last:null,count:0}, daily:{date:null,xp:0}, srs:{}, missions:{}, goal:50},
  JSON.parse(localStorage.getItem(KEY) || "{}")
);
function saveS(){ localStorage.setItem(KEY, JSON.stringify(S)); S_DIRTY = true; }
let S_DIRTY = false;   // js/cloud.js syncs to the account (batched) when the user is signed in

/** Merge two progress objects (local guest progress + account copy) without losing anything. Pure function. */
function mergeState(a, b){
  if (!b) return a; if (!a) return b;
  const m = Object.assign({}, b, {goal: a.goal || b.goal, sound: a.sound !== undefined ? a.sound : b.sound});
  m.xp = Math.max(a.xp||0, b.xp||0);
  m.done = Object.assign({}, a.done, b.done);
  m.missions = Object.assign({}, b.missions);
  for (const k in (a.missions||{})) if ((a.missions[k]||"").length > (m.missions[k]||"").length) m.missions[k] = a.missions[k];
  m.srs = Object.assign({}, b.srs);
  for (const k in (a.srs||{})){ const x = a.srs[k], y = m.srs[k];
    if (!y || x.box > y.box || (x.box === y.box && x.due > y.due)) m.srs[k] = x; }
  m.gram = Object.assign({}, b.gram);
  for (const u in (a.gram||{})){ const x = a.gram[u], y = m.gram[u];
    if (!y){ m.gram[u] = x; continue; }
    const bx = Object.assign({}, y.b); for (const i in x.b) bx[i] = Math.max(x.b[i], bx[i]||0);
    m.gram[u] = {b: bx, rounds: Math.max(x.rounds||0, y.rounds||0), best: Math.max(x.best||0, y.best||0)}; }
  const sa = a.streak||{}, sb = b.streak||{};
  m.streak = (sa.last||"") > (sb.last||"") ? sa : (sb.last||"") > (sa.last||"") ? sb : {last: sa.last||sb.last||null, count: Math.max(sa.count||0, sb.count||0)};
  const da = a.daily||{}, dbb = b.daily||{};
  m.daily = da.date === dbb.date ? {date: da.date, xp: Math.max(da.xp||0, dbb.xp||0)} : ((da.date||"") > (dbb.date||"") ? da : dbb);
  return m;
}
function localDate(d = new Date()){
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function addDays(n){ return localDate(new Date(Date.now()+n*864e5)); }

const LEVELS = [
  [0,"مبتدئ 🌱"],[100,"تلميذ 🪄"],[300,"مجتهد 📘"],[600,"نجم 🌟"],[1000,"محترف 🎖️"],
  [1600,"بطل ⚡"],[2500,"أسطورة 🔥"],[4000,"Native-ish 🐉"]
];
function levelInfo(xp = S.xp){
  let i = 0; while (i+1 < LEVELS.length && xp >= LEVELS[i+1][0]) i++;
  const next = LEVELS[i+1];
  return {name:LEVELS[i][1], idx:i+1, next: next ? next[0] : null, base: LEVELS[i][0]};
}
function streakNow(){
  if (!S.streak.last) return 0;
  return (S.streak.last === localDate() || S.streak.last === addDays(-1)) ? S.streak.count : 0;
}
function dailyXP(){ return S.daily.date === localDate() ? S.daily.xp : 0; }

function addXP(n){
  const t = localDate();
  if (S.daily.date !== t) S.daily = {date:t, xp:0};
  S.daily.xp += n; S.xp += n;
  if (S.streak.last !== t){
    S.streak.count = S.streak.last === addDays(-1) ? S.streak.count + 1 : 1;
    S.streak.last = t;
  }
  saveS(); renderTop(true);
}

function renderTop(bump){
  let el = document.getElementById("topbar");
  if (!el){
    el = document.createElement("header"); el.id = "topbar"; el.className = "topbar";
    document.body.prepend(el);
  }
  const d = Math.min(100, dailyXP()/S.goal*100);
  el.innerHTML = `<div class="in">
      <a class="brand" href="index.html">🚀<span class="full"> Fluent Gamal</span></a>
      <div class="stats">
        <span class="pill" title="أيام ورا بعض">🔥 ${streakNow()}</span>
        <span class="pill xp" id="xpPill" title="نقطك">⭐ ${S.xp}</span>
        <button class="me" id="meBtn" aria-label="حسابك والإعدادات" aria-haspopup="dialog">${meIcon()}</button>
      </div></div>
    <div class="daily" title="هدف النهارده: ${S.goal} نقطة"><div style="width:${d}%"></div></div>`;
  el.querySelector("#meBtn").onclick = openMenu;
  if (bump){ const p = document.getElementById("xpPill"); p.classList.add("bump"); setTimeout(()=>p.classList.remove("bump"),220); }
  syncHeader();
}

// ===== account + settings menu: everything used rarely lives here, not on the screen =====
const CL = ()=>window.CLOUD || {enabled:false};
function meIcon(){
  const u = CL().user;
  if (u && u.photoURL) return `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`;
  if (u) return `<span>${esc((u.displayName || u.email || "?").trim()[0].toUpperCase())}</span>`;
  return `<span aria-hidden="true">👤</span>`;
}
function openMenu(){
  closeMenu();
  const C = CL(), u = C.user, lv = levelInfo();
  const bg = document.createElement("div"); bg.className = "menu-bg"; bg.id = "menuBg"; bg.onclick = closeMenu;
  const m = document.createElement("div"); m.className = "menu"; m.id = "menu"; m.setAttribute("role","dialog"); m.setAttribute("aria-label","حسابك والإعدادات");
  const sync = C.error ? "⚠️ المزامنة واقفة، هنجرّب تاني لوحدنا" : C.lastSync ? "☁️ اتحفظ " + C.lastSync.toLocaleTimeString("ar-EG",{hour:"2-digit",minute:"2-digit"}) : "☁️ تقدمك محفوظ على حسابك";
  m.innerHTML = `
    ${C.enabled ? (u
      ? `<div class="m-acct"><span class="me big">${meIcon()}</span><div><b>${esc(u.displayName || "")}</b><div class="hint">${esc(u.email || "")}</div><div class="hint">${sync}</div></div></div>`
      : `<div class="m-acct guest"><div><b>☁️ تقدمك على الجهاز ده بس</b><div class="hint">سجّل عشان ماتضيعش نقطك، وتكمّل من أي جهاز.</div></div>
         <button class="primary wide" data-m="in">الدخول بحساب Google</button></div>`) : ""}
    <div class="m-row"><span>المستوى</span><b>${lv.name}</b></div>
    <div class="m-row hint" style="margin-top:-6px">${lv.next ? `فاضل ${lv.next - S.xp} نقطة للمستوى الجاي` : "وصلت لآخر مستوى 🐉"}</div>
    <div class="m-sec">🎯 هدف كل يوم</div>
    <div class="seg">${[[30,"خفيف"],[50,"عادي"],[100,"جامد"],[200,"وحش"]].map(([g,n])=>`<button data-g="${g}" class="${S.goal===g?"on":""}">${g}<small>${n}</small></button>`).join("")}</div>
    <label class="m-row switch"><span>🔊 أصوات الصح والغلط</span><input type="checkbox" data-m="snd" ${S.sound===false?"":"checked"}></label>
    ${u ? "" : `<div class="m-sec">نسخة احتياطية</div><div class="m-links"><button class="linkish" data-m="exp">💾 انسخ تقدمك</button><button class="linkish" data-m="imp">📥 رجّع نسخة</button></div>`}
    ${u ? `<button class="linkish danger" data-m="out">خروج من الحساب</button>` : ""}`;
  document.body.append(bg, m);
  const mb = document.getElementById("meBtn");                 // anchor under the button (wide screens)
  if (mb){ const r = mb.getBoundingClientRect(); m.style.left = Math.max(10, Math.min(r.left, innerWidth - m.offsetWidth - 10)) + "px"; }
  const on = (k, f)=>{ const b = m.querySelector(`[data-m="${k}"]`); if (b) b.onclick = f; };
  on("in", ()=>{ closeMenu(); C.signIn(); });
  on("out", ()=>{ closeMenu(); C.signOut(); });
  m.querySelector('[data-m="snd"]').onchange = e=>{ S.sound = e.target.checked; saveS(); if (S.sound) sfx("ok"); };
  m.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ S.goal = +b.dataset.g; saveS(); renderTop(); openMenu(); document.dispatchEvent(new Event("progress-synced")); });
  on("exp", e=>{ navigator.clipboard.writeText(btoa(unescape(encodeURIComponent(JSON.stringify(S))))); e.target.textContent = "✅ اتنسخت، احفظها في مكان"; });
  on("imp", ()=>{ const t = prompt("الصق النسخة الاحتياطية هنا:"); if (!t) return;
    try{ localStorage.setItem(KEY, decodeURIComponent(escape(atob(t.trim())))); location.reload(); }catch(e){ alert("النسخة دي مش سليمة"); } });
  document.addEventListener("keydown", menuEsc);
}
function menuEsc(e){ if (e.key === "Escape") closeMenu(); }
function closeMenu(){ ["menu","menuBg"].forEach(id=>{ const x = document.getElementById(id); if (x) x.remove(); }); document.removeEventListener("keydown", menuEsc); }
document.addEventListener("cloud-change", ()=>{ if (document.getElementById("topbar")) renderTop(); if (document.getElementById("menu")) openMenu(); });

/** Gentle sign-in nudge: only for guests who already have progress worth keeping; dismissing snoozes it a week. */
function nudgeHTML(){
  const C = CL();
  if (!C.enabled || C.user || S.xp < 30 || (S.nudgeOff && S.nudgeOff > localDate())) return "";
  return `<div class="nudge"><span>☁️ عندك <b>${S.xp}</b> نقطة على الجهاز ده بس.</span>
    <button class="linkish" data-nudge="in">احفظها على حسابك</button><button class="x" data-nudge="x" aria-label="مش دلوقتي">✕</button></div>`;
}
function wireNudge(box, redraw){
  const i = box.querySelector('[data-nudge="in"]'), x = box.querySelector('[data-nudge="x"]');
  if (i) i.onclick = ()=>CL().signIn();
  if (x) x.onclick = ()=>{ S.nudgeOff = addDays(7); saveS(); redraw(); };
}
function syncHeader(){
  const el = document.getElementById("topbar"); if (el) document.documentElement.style.setProperty("--hdr", el.offsetHeight + "px");
  syncNav();
}
// real height of the fixed bottom bar (incl. safe-area padding) → sheet sits exactly on it, content never hides under it
function syncNav(){
  const b = document.querySelector(".navbar,.review-btns");
  if (b && !document.body.classList.contains("typing")) document.documentElement.style.setProperty("--navh", b.offsetHeight + "px");
}
addEventListener("resize", syncHeader); addEventListener("load", syncHeader);
// on-screen keyboard: hide fixed bottom bars while typing so they don't cover the text box
document.addEventListener("focusin", e=>{ if (e.target.matches("textarea,input")){ document.body.classList.add("typing"); closeSheet(); } });
document.addEventListener("focusout", e=>{ if (e.target.matches("textarea,input")) document.body.classList.remove("typing"); });

// ===== toast: short feedback that is always visible, wherever the user scrolled =====
let TOAST_T = null;
function toast(text, kind = "ok"){
  let t = document.getElementById("toast");
  if (!t){ t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.append(t); }
  t.textContent = text; t.className = "toast show " + kind;
  if (kind === "bad") sfx("bad");
  clearTimeout(TOAST_T); TOAST_T = setTimeout(()=>t.className = "toast " + kind, 1400);
}

// ===== tiny sounds + confetti (fun, cheap, muted with S.sound=false) =====
let AC = null;
function sfx(k){
  if (S.sound === false) return;
  try{
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = k==="ok" ? [660,880] : k==="bad" ? [200,150] : k==="combo" ? [660,880,1100] : [523,659,784,1046];
    notes.forEach((f,j)=>{ const o=AC.createOscillator(), g=AC.createGain(), t=AC.currentTime + j*.09;
      o.type = k==="bad" ? "square" : "triangle"; o.frequency.value = f; o.connect(g); g.connect(AC.destination);
      g.gain.setValueAtTime(.07,t); g.gain.exponentialRampToValueAtTime(.001,t+.18); o.start(t); o.stop(t+.2); });
  }catch(e){}
}
function confetti(n = 26){
  const em = ["🎉","⭐","✨","🔥","💥","🪄"];
  for (let i=0;i<n;i++){ const s=document.createElement("span"); s.className="conf"; s.textContent=em[i%em.length];
    s.style.left = Math.random()*96+"vw"; s.style.animationDelay = Math.random()*.35+"s"; s.style.fontSize = 16+Math.random()*16+"px";
    document.body.append(s); setTimeout(()=>s.remove(), 2000); }
}


// ===== bottom sheet: word meaning shown right where the user is reading =====
function sheetEl(){
  let s = document.getElementById("sheet");
  if (s) return s;
  s = document.createElement("div"); s.id = "sheet"; s.className = "sheet";
  s.innerHTML = `<div class="in"><div class="top"><button class="say-btn" aria-label="اسمع">🔊</button>
    <div class="word"></div><button class="x" aria-label="اقفل">✕</button></div>
    <div class="mean"></div><div class="ex"></div></div>`;
  document.body.append(s);
  s.querySelector(".x").onclick = closeSheet;
  // tap outside closes it (but not when tapping another word — that just swaps the content)
  document.addEventListener("click", e=>{
    if (!s.classList.contains("open")) return;
    if (s.contains(e.target) || e.target.closest(".w,.t,.wcard")) return;
    closeSheet();
  }, true);
  // scrolling away from the word closes it (ignore our own auto-scroll right after opening)
  addEventListener("scroll", ()=>{
    if (!s.classList.contains("open") || Date.now() - SHEET_AT < 700) return;
    if (Math.abs(scrollY - SHEET_Y) > 90) closeSheet();
  }, {passive:true});
  return s;
}
let SHEET_AT = 0, SHEET_Y = 0;
function openSheet(word, meaning, example){
  const s = sheetEl();
  s.querySelector(".word").textContent = word;
  s.querySelector(".mean").textContent = meaning || "";
  const ex = s.querySelector(".ex"); ex.textContent = example || ""; ex.style.display = example ? "" : "none";
  s.querySelector(".say-btn").onclick = ()=>speak(word, .85);
  ex.onclick = ()=>speak(example);
  s.classList.add("open");
  SHEET_AT = Date.now();
  setTimeout(()=>{ SHEET_Y = scrollY; }, 650);   // baseline after the auto-scroll settles
  SHEET_Y = scrollY;
}
function closeSheet(){
  const s = document.getElementById("sheet"); if (s) s.classList.remove("open");
  document.querySelectorAll(".w.on").forEach(x=>x.classList.remove("on"));
}

// scroll the next unsolved card into view (one-handed flow on phones)
function goNext(card){
  let n = card.nextElementSibling;
  while (n && !n.classList.contains("card")) n = n.nextElementSibling;
  if (n) setTimeout(()=>n.scrollIntoView({behavior:"smooth", block:"center"}), 650);
}

// ===== TTS =====
let VOICE = null;
function pickVoice(){
  const vs = speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang));
  VOICE = vs.find(v=>/Google US English/i.test(v.name)) || vs.find(v=>/en-US/i.test(v.lang) && /natural|online/i.test(v.name))
       || vs.find(v=>/en-US/i.test(v.lang)) || vs.find(v=>/en-GB/i.test(v.lang)) || vs[0] || null;
}
if ("speechSynthesis" in window){ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function speak(text, rate = 0.92, onend){
  if (!("speechSynthesis" in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/[\[\]]|\|[^\]]*/g,""));
  u.lang = "en-US"; u.rate = rate; if (VOICE) u.voice = VOICE;
  if (onend) u.onend = onend;
  speechSynthesis.speak(u);
}

// ===== Speech recognition =====
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
let ACTIVE_REC = null;
/** Attach a mic button that appends English speech to a textarea (or calls onFinal). */
function micButton({btn, note, lang="en-US", target, onFinal, continuous=true}){
  if (!SR){ btn.disabled = true; if (note) note.textContent = "الكلام بالمايك شغال في Chrome بس."; return; }
  let rec = null;
  btn.onclick = ()=>{
    if (rec){ rec.stop(); return; }
    if (ACTIVE_REC) ACTIVE_REC.stop();
    speechSynthesis.cancel();
    rec = new SR(); ACTIVE_REC = rec;
    rec.lang = lang; rec.continuous = continuous; rec.interimResults = true;
    const base = target && target.value ? target.value.trim()+" " : "";
    let fin = "";
    const label = btn.textContent;
    rec.onresult = e=>{
      let tmp = "";
      for (let i = e.resultIndex; i < e.results.length; i++){
        const r = e.results[i];
        if (r.isFinal) fin += r[0].transcript.trim()+" "; else tmp += r[0].transcript;
      }
      if (target) target.value = base + fin + tmp;
      if (note && !target) note.textContent = (fin+tmp).trim();
    };
    rec.onstart = ()=>{ btn.classList.add("on"); btn.textContent = "⏹️ وقّف"; if (note && target) note.textContent = "بسمعك…"; };
    rec.onerror = e=>{ if (note) note.textContent = e.error==="not-allowed" ? "اسمح للمتصفح يستخدم المايك (علامة القفل جنب اللينك)." :
                         e.error==="no-speech" ? "مسمعتش حاجة، جرّب تاني." : "مشكلة في المايك: "+e.error; };
    rec.onend = ()=>{
      btn.classList.remove("on"); btn.textContent = label; rec = null; ACTIVE_REC = null;
      if (target){ target.value = (base+fin).trim(); target.dispatchEvent(new Event("input")); if (note && note.textContent==="بسمعك…") note.textContent=""; }
      if (onFinal) onFinal(fin.trim());
    };
    rec.start();
  };
}

// ===== text compare for shadowing =====
function normWords(s){ return s.toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9' ]+/g," ").split(/\s+/).filter(Boolean); }
function compareSpeech(target, said){
  const T = normWords(target), A = normWords(said);
  // LCS on words
  const dp = Array(T.length+1).fill(0).map(()=>Array(A.length+1).fill(0));
  for (let i=1;i<=T.length;i++) for (let j=1;j<=A.length;j++)
    dp[i][j] = T[i-1]===A[j-1] ? dp[i-1][j-1]+1 : Math.max(dp[i-1][j], dp[i][j-1]);
  const hit = new Set(); let i=T.length, j=A.length;
  while (i>0 && j>0){ if (T[i-1]===A[j-1]){ hit.add(i-1); i--; j--; } else if (dp[i-1][j]>=dp[i][j-1]) i--; else j--; }
  const score = T.length ? Math.round(hit.size / Math.max(T.length, A.length*0.9) * 100) : 0;
  return {score: Math.min(100, score), html: T.map((w,k)=>`<span class="${hit.has(k)?"hit":"miss"}">${w}</span>`).join(" ")};
}

// ===== SRS (Leitner) =====
const BOX_DAYS = [0, 1, 3, 7, 14, 30, 60];
function srsAdd(word){ if (!S.srs[word[0]]) S.srs[word[0]] = {ar:word[1], ex:word[2]||"", box:0, due:localDate()}; }
function srsDue(){ const t = localDate(); return Object.entries(S.srs).filter(([,v])=>v.due <= t); }
function srsAnswer(key, known){
  const c = S.srs[key]; if (!c) return;
  c.box = known ? Math.min(BOX_DAYS.length-1, c.box+1) : 0;
  c.due = known ? addDays(BOX_DAYS[c.box]) : localDate();
  saveS();
}

function esc(s){ return String(s).replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function shuffle(a){ return a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]); }
function trackOf(id){ return TRACKS.find(t=>t.id===id.split("-")[0]); }
function lessonById(id){ return LESSONS.find(l=>l.id===id); }
function nextLesson(){ return ORDER.map(lessonById).find(l=>l && !S.done[l.id]); }
