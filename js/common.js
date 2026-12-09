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
// ===== icons (Lucide) + text helpers: no emoji anywhere in the UI =====
const EMOJI = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\uFE0F\u200D\u20E3]/gu;
/** inline SVG icon. cls: extra classes ("fill" = filled shape, e.g. stars) */
function ic(name, cls = ""){
  const p = (typeof ICONS !== "undefined" && ICONS[name]) || "";
  return `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
}
/** content HTML from the data files: meaningful markers → icons, every other emoji removed */
function rich(html){
  return String(html || "")
    .replace(/❌\uFE0F?/g, ic("circle-x","t-bad")).replace(/✅\uFE0F?|✔\uFE0F?/g, ic("circle-check","t-ok"))
    .replace(/⚠\uFE0F?/g, ic("triangle-alert","t-warn")).replace(/💡/g, ic("lightbulb","t-warn"))
    .replace(EMOJI, "").replace(/ {2,}/g, " ")
    // isolate each English run inside Arabic text so bidi never scrambles "(know, like = أعتقد, need)"
    .split(/(<[^>]*>|&[#a-z0-9]+;)/i).map(part => part.startsWith("<") || part.startsWith("&") ? part
      : part.replace(/-?[A-Za-z][A-Za-z0-9'’-]*(?:[ ,.\/!?:;]+[A-Za-z0-9][A-Za-z0-9'’-]*)*/g, m => `<bdi>${m}</bdi>`)).join("");
}
const arT = s => rich(esc(s));   // Arabic title with English bits isolated
const TRACK_IC = {hp:"wand-sparkles", st:"briefcase-business", br:"mic-vocal", ps:"brain", ai:"bot", cm:"messages-square"};
const trackIcon = (t, big)=>`<span class="tile-ic${big?" lg":""}" style="--tc:${t.color}">${ic(TRACK_IC[t.id] || "book-open")}</span>`;
const starsHTML = n=>`<span class="stars" aria-label="${n} من 3 نجوم">${[0,1,2].map(i=>ic("star", i<n ? "fill" : "")).join("")}</span>`;

function localDate(d = new Date()){
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function addDays(n){ return localDate(new Date(Date.now()+n*864e5)); }

const LEVELS = [
  [0,"مبتدئ"],[100,"تلميذ"],[300,"مجتهد"],[600,"نجم"],[1000,"محترف"],
  [1600,"بطل"],[2500,"أسطورة"],[4000,"Native-ish"]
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
  document.dispatchEvent(new Event("practiced"));            // daily-reminder bookkeeping (cloud.js)
}

/** Browse-mode header (home, gym hub). Focus pages (lesson, drill round, review) build their own minimal bar. */
function renderTop(bump){
  if (document.body.classList.contains("focus")){ syncHeader(); return; }
  let el = document.getElementById("topbar");
  if (!el){
    el = document.createElement("header"); el.id = "topbar"; el.className = "topbar";
    document.body.prepend(el);
  }
  el.innerHTML = `<div class="in">
      <a class="brand" href="index.html" aria-label="FluentVibes — الرئيسية"><span class="logo"><img src="icons/icon-192.png" alt=""></span><span>FluentVibes</span></a>
      <div class="stats">
        <span class="stat" title="أيام ورا بعض">${ic("flame","t-reward")}<b>${streakNow()}</b></span>
        <span class="stat" id="xpPill" title="نقطك">${ic("star","t-reward fill")}<b>${S.xp}</b></span>
        <button class="me" id="meBtn" aria-label="حسابك والإعدادات" aria-haspopup="dialog">${meIcon()}</button>
      </div></div>`;
  el.querySelector("#meBtn").onclick = openMenu;
  if (bump){ const p = document.getElementById("xpPill"); p.classList.add("bump"); setTimeout(()=>p.classList.remove("bump"),250); }
  syncHeader();
}

/** Bottom tab bar for browse pages: the 3 places people go every day, in thumb reach. */
function renderTabs(active){
  let el = document.getElementById("tabbar");
  if (!el){ el = document.createElement("nav"); el.id = "tabbar"; el.className = "tabbar"; el.setAttribute("aria-label","التنقل"); document.body.append(el); }
  const due = srsDue().length;
  const T = [["home","index.html","house","الرئيسية"],["gym","grammar.html","dumbbell","القواعد"],["review","review.html","layers","المراجعة"]];
  el.innerHTML = `<div class="in">${T.map(([k,h,i,n])=>`<a href="${h}" class="${k===active?"on":""}" ${k===active?'aria-current="page"':""}>
    <span class="ti">${ic(i)}${k==="review" && due ? `<span class="badge">${due > 99 ? "99+" : due}</span>` : ""}</span><span>${n}</span></a>`).join("")}</div>`;
  syncNav();
}

// ===== account + settings menu: everything used rarely lives here, not on the screen =====
// Wide screens: a popover under the account button. Phones (<640px): a bottom sheet in thumb reach.
const CL = ()=>window.CLOUD || {enabled:false};
function meIcon(){
  const u = CL().user;
  if (u && u.photoURL) return `<img src="${esc(u.photoURL)}" alt="" referrerpolicy="no-referrer">`;
  if (u) return `<span>${esc((u.displayName || u.email || "?").trim()[0].toUpperCase())}</span>`;
  return ic("user");
}
// Latin digits everywhere in the UI (toLocaleTimeString("ar-EG") would switch to ٠١٢)
const clock = d=>{ const h = d.getHours(); return `${h % 12 || 12}:${String(d.getMinutes()).padStart(2,"0")} ${h < 12 ? "ص" : "م"}`; };
/** Opens the menu, or redraws it in place (same scroll position, no animation) when it is already open. */
function openMenu(){
  let m = document.getElementById("menu");
  const fresh = !m;
  if (fresh){
    const bg = document.createElement("div"); bg.className = "menu-bg"; bg.id = "menuBg"; bg.onclick = closeMenu;
    m = document.createElement("div"); m.className = "menu"; m.id = "menu";
    m.setAttribute("role","dialog"); m.setAttribute("aria-modal","true"); m.tabIndex = -1; m.setAttribute("aria-label","حسابك والإعدادات");
    document.body.append(bg, m);
    document.documentElement.classList.add("menu-open");
    document.addEventListener("keydown", menuEsc);
  }
  const keepY = m.scrollTop;
  const C = CL(), u = C.user, lv = levelInfo();
  const sync = C.error ? "المزامنة واقفة، هنجرّب تاني لوحدنا" : C.lastSync ? "اتحفظ الساعة " + clock(C.lastSync) : "تقدمك محفوظ على حسابك";
  const pct = lv.next ? Math.round((S.xp - lv.base) / (lv.next - lv.base) * 100) : 100;
  const level = `<div class="m-level"><div class="m-row"><span>المستوى: <b>${lv.name}</b></span>
      <span class="hint">${lv.next ? `فاضل ${lv.next - S.xp} نقطة` : "آخر مستوى"}</span></div><div class="bar"><div style="width:${pct}%"></div></div></div>`;
  m.innerHTML = `<div class="m-grab" aria-hidden="true"></div>
    <div class="m-head">${u
      ? `<span class="me big">${meIcon()}</span><div class="m-who"><b>${esc(u.displayName || u.email || "")}</b>
           <div class="hint ${C.error ? "t-bad" : ""}">${ic(C.error ? "triangle-alert" : "cloud")}<span>${sync}</span></div></div>`
      : `<div class="m-who"><b>حسابك والإعدادات</b></div>`}
      <button class="icon-btn sm m-x" data-m="close" aria-label="اقفل">${ic("x")}</button></div>
    ${C.enabled && !u ? `<div class="m-guest"><div class="m-title">${ic("cloud")}<span>تقدمك على الجهاز ده بس</span></div>
        <div class="hint">سجّل دخول عشان نقطك ماتضيعش، وتكمّل من أي جهاز.</div>
        <button class="primary" data-m="in">الدخول بحساب Google</button></div>` : ""}
    ${level}
    <div class="m-group">
      <div class="m-item stack"><div class="m-title">${ic("target")}<span>هدف كل يوم</span></div>
        <div class="seg" role="radiogroup" aria-label="هدف كل يوم">${[[30,"خفيف"],[50,"عادي"],[100,"جامد"],[200,"وحش"]].map(([g,n])=>
          `<button role="radio" aria-checked="${S.goal===g}" data-g="${g}" class="${S.goal===g?"on":""}">${g}<small>${n}</small></button>`).join("")}</div></div>
      ${reminderBlock()}
      <label class="m-item switch"><span class="m-title">${ic("volume-2")}<span>أصوات الصح والغلط</span></span>
        <input type="checkbox" role="switch" data-m="snd" ${S.sound===false?"":"checked"}></label>
      ${PU() && PU().canInstall ? `<button class="m-item" data-m="inst"><span class="m-title">${ic("smartphone")}<span>ثبّت التطبيق على جهازك</span></span>${ic("chevron-left","chev")}</button>` : ""}
    </div>
    ${u ? `<button class="m-out" data-m="out">${ic("log-out")}<span>خروج من الحساب</span></button>` : ""}`;
  if (fresh){
    const mb = document.getElementById("meBtn");                 // anchor under the button (wide screens only; phones get the bottom sheet)
    if (mb && innerWidth >= 640){ const r = mb.getBoundingClientRect(); m.style.left = Math.max(10, Math.min(r.left, innerWidth - m.offsetWidth - 10)) + "px"; }
  } else m.classList.add("still");
  m.scrollTop = keepY;
  const on = (k, f)=>{ const b = m.querySelector(`[data-m="${k}"]`); if (b) b.onclick = f; };
  on("close", closeMenu);
  on("in", ()=>{ closeMenu(); C.signIn(); });
  on("out", ()=>{ closeMenu(); C.signOut(); });
  m.querySelector('[data-m="snd"]').onchange = e=>{ S.sound = e.target.checked; saveS(); if (S.sound) sfx("ok"); };
  m.querySelectorAll("[data-g]").forEach(b=>b.onclick=()=>{ S.goal = +b.dataset.g; saveS(); renderTop(); openMenu();
    document.dispatchEvent(new Event("progress-synced")); m.focus({preventScroll:true}); });
  const P = PU();
  const sw = m.querySelector('[data-m="push"]');
  if (sw) sw.onchange = async e=>{ e.target.disabled = true;
    if (e.target.checked) await enableReminder(); else { await P.disable(); toast("وقّفنا التذكير اليومي", "info"); }
    if (document.getElementById("menu")) openMenu(); };
  const tm = m.querySelector('[data-m="ptime"]');
  if (tm) tm.onchange = e=>{ P.setTime(e.target.value === "auto" ? null : +e.target.value).then(()=>toast("اتغيّر وقت التذكير", "ok")).catch(()=>toast("ماتغيّرش، جرّب تاني", "bad")); };
  on("ptest", async e=>{ const b = e.currentTarget; b.disabled = true; const j = await P.test().catch(()=>null);
    toast(j && j.ok ? "اتبعت، بص على الإشعارات" : j && j.error === "slow_down" ? "استنى دقيقة وجرّب تاني" : "ماوصلش، جرّب كمان شوية", j && j.ok ? "ok" : "bad");
    setTimeout(()=>{ b.disabled = false; }, 4000); });
  on("inst", ()=>{ closeMenu(); P.install(); });
  if (fresh) m.focus({preventScroll:true});   // focus inside the dialog (Esc / Tab work) without a ring on a random button
}
function reminderBlock(){
  const P = PU(); if (!P) return "";
  if (P.needsInstall) return `<div class="m-item stack"><div class="m-title">${ic("bell")}<span>تذكير يومي</span></div>
    <div class="hint">على الآيفون: دوس <b>مشاركة</b> وبعدين <b>إضافة إلى الشاشة الرئيسية</b>، وافتح التطبيق من هناك عشان التذكير يشتغل.</div></div>`;
  if (!P.canAsk) return "";
  const t = P.min;
  return `<div class="m-item stack">
    <label class="switch m-row"><span class="m-title">${ic("bell")}<span>تذكير يومي</span></span><input type="checkbox" role="switch" data-m="push" ${P.on ? "checked" : ""} ${P.denied ? "disabled" : ""}></label>
    ${P.denied ? `<div class="hint">الإشعارات مقفولة للموقع ده. افتحها من إعدادات المتصفح (علامة القفل جنب اللينك).</div>` : P.on ? `
      <div class="m-sub"><select class="sel" data-m="ptime" aria-label="وقت التذكير">
        <option value="auto" ${t == null ? "selected" : ""}>تلقائي: في وقت مذاكرتك</option>
        ${Array.from({length: 15}, (_, i)=>i + 8).map(h=>`<option value="${h*60}" ${t === h*60 ? "selected" : ""}>${hourLabel(h)}</option>`).join("")}
      </select><button class="txt" data-m="ptest">ابعت تجربة</button></div>` : `<div class="hint">مرة واحدة في اليوم، ومش هنبعت لو ذاكرت خلاص.</div>`}</div>`;
}
function menuEsc(e){ if (e.key === "Escape") closeMenu(); }
function closeMenu(){
  const had = document.getElementById("menu");
  ["menu","menuBg"].forEach(id=>{ const x = document.getElementById(id); if (x) x.remove(); });
  document.documentElement.classList.remove("menu-open");
  document.removeEventListener("keydown", menuEsc);
  const mb = document.getElementById("meBtn"); if (had && mb) mb.focus({preventScroll:true});
}
document.addEventListener("cloud-change", ()=>{ if (document.getElementById("topbar")) renderTop(); if (document.getElementById("menu")) openMenu(); });

/** Gentle sign-in nudge: only for guests who already have progress worth keeping; dismissing snoozes it a week. */
const PU = ()=>window.PUSH || null;
const hourLabel = h=>`${h % 12 || 12} ${h < 12 ? "الصبح" : h < 16 ? "الضهر" : h < 19 ? "العصر" : "بالليل"}`;
/** Ask for the daily reminder once the learner has finished a lesson (never on first visit), like Duolingo. */
function remindHTML(){
  const P = PU();
  if (!P || P.on || P.denied || Object.keys(S.done).length < 1 || (S.remindOff && S.remindOff > localDate())) return "";
  if (P.needsInstall) return `<div class="nudge">${ic("bell")}<div>عشان نفكّرك كل يوم: دوس <b>مشاركة</b> وبعدين <b>إضافة إلى الشاشة الرئيسية</b>، وافتح التطبيق من هناك.</div>
    <button class="icon-btn sm" data-nudge="rx" aria-label="مش دلوقتي">${ic("x")}</button></div>`;
  if (!P.canAsk) return "";
  return `<div class="nudge">${ic("bell")}<div>نفكّرك بكرة في نفس الوقت؟ <button class="txt" data-nudge="remind">فعّل التذكير اليومي</button></div>
    <button class="icon-btn sm" data-nudge="rx" aria-label="مش دلوقتي">${ic("x")}</button></div>`;
}
function nudgeHTML(){
  const r = remindHTML(); if (r) return r;
  const C = CL();
  if (!C.enabled || C.user || S.xp < 30 || (S.nudgeOff && S.nudgeOff > localDate())) return "";
  return `<div class="nudge">${ic("cloud")}<div>عندك <b>${S.xp}</b> نقطة على الجهاز ده بس. <button class="txt" data-nudge="in">احفظها على حسابك</button></div>
    <button class="icon-btn sm" data-nudge="x" aria-label="مش دلوقتي">${ic("x")}</button></div>`;
}
function wireNudge(box, redraw){
  const i = box.querySelector('[data-nudge="in"]'), x = box.querySelector('[data-nudge="x"]');
  if (i) i.onclick = ()=>CL().signIn();
  if (x) x.onclick = ()=>{ S.nudgeOff = addDays(7); saveS(); redraw(); };
  const rx = box.querySelector('[data-nudge="rx"]'), rm = box.querySelector('[data-nudge="remind"]');
  if (rx) rx.onclick = ()=>{ S.remindOff = addDays(3); saveS(); redraw(); };
  if (rm) rm.onclick = ()=>enableReminder().then(redraw);
}
async function enableReminder(){
  try{
    if (await PU().enable(null)) toast("تمام، هنفكّرك كل يوم في وقت مذاكرتك", "ok");
    else toast("الإشعارات اتقفلت. تقدر تفتحها من إعدادات المتصفح", "bad");
  }catch(e){ toast("ماقدرناش نفعّل التذكير على الجهاز ده", "bad"); }
}
function syncHeader(){
  const el = document.getElementById("topbar") || document.getElementById("focusbar"); if (el) document.documentElement.style.setProperty("--hdr", el.offsetHeight + "px");
  syncNav();
}
// real height of the fixed bottom bar (incl. safe-area padding) → sheet sits exactly on it, content never hides under it
function syncNav(){
  const b = document.querySelector(".navbar,.review-btns,.tabbar");
  if (b && !document.body.classList.contains("typing")) document.documentElement.style.setProperty("--navh", b.offsetHeight + "px");
}
addEventListener("resize", syncHeader); addEventListener("load", syncHeader);
// on-screen keyboard: hide fixed bottom bars while typing so they don't cover the text box
document.addEventListener("focusin", e=>{ if (e.target.matches("textarea,input")){ document.body.classList.add("typing"); closeSheet(); } });
document.addEventListener("focusout", e=>{ if (e.target.matches("textarea,input")) document.body.classList.remove("typing"); });

// ===== toast: short feedback that is always visible, wherever the user scrolled =====
let TOAST_T = null;
/** kind: ok | bad | xp (xp shows a star) | info (neutral: a setting changed, nothing was right or wrong). text is plain text. */
function toast(text, kind = "ok"){
  let t = document.getElementById("toast");
  if (!t){ t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role","status"); document.body.append(t); }
  const icn = kind === "bad" ? ic("circle-x") : kind === "xp" ? ic("star","fill") : kind === "info" ? ic("info") : ic("circle-check");
  // "+10" / "×2" / "70%" stay in LTR order inside the Arabic line (otherwise RTL shows "10+")
  t.innerHTML = icn + `<span>${arT(text).replace(/[+×]?\d+%?/g, m=>`<bdi dir="ltr">${m}</bdi>`)}</span>`; t.className = "toast show " + kind;
  if (kind === "bad") sfx("bad");
  clearTimeout(TOAST_T); TOAST_T = setTimeout(()=>t.className = "toast " + kind, Math.min(4000, 1400 + text.length * 35));   // long messages stay readable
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
function confetti(n = 34){
  const cs = ["#7C5CFF","#F5B942","#2FBF71","#4FC3F7","#FF7AB6"];
  for (let i=0;i<n;i++){ const p=document.createElement("i"); p.className="conf";
    p.style.left = Math.random()*98+"vw"; p.style.background = cs[i%cs.length];
    p.style.animationDelay = Math.random()*.3+"s"; p.style.width = 6+Math.random()*6+"px"; p.style.height = 10+Math.random()*8+"px";
    p.style.setProperty("--r", (Math.random()*720-360)+"deg");
    document.body.append(p); setTimeout(()=>p.remove(), 2200); }
}

// ===== bottom sheet: word meaning shown right where the user is reading =====
function sheetEl(){
  let s = document.getElementById("sheet");
  if (s) return s;
  s = document.createElement("div"); s.id = "sheet"; s.className = "sheet";
  s.innerHTML = `<div class="in"><div class="top"><button class="icon-btn say-btn" aria-label="اسمع">${ic("volume-2")}</button>
    <div class="word"></div><button class="icon-btn x" aria-label="اقفل">${ic("x")}</button></div>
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

// ===== TTS: natural voice from /api/tts (Workers AI, cached), the browser voice only as a fallback =====
// speak(text, rate, onend)      one line; rate < .8 = slow (same clip at 0.75x, pitch kept). Long text is split.
// speakQueue(texts, rate, onend) reads sentence by sentence, fetching the next one while the current one plays.
// stopSpeak()                    stops everything (audio + browser voice); pending callbacks are dropped.
// prefetchSpeech(texts)          warms clips (e.g. when a lesson opens) so taps play instantly.
const TTS_SLOW = 0.75, TTS_WAIT = 3500, TTS_MAX = 380, TTS_KEEP = 300;
const TTS_CLIPS = new Map();            // clean text -> Promise<blob URL | null>
const TTS_AUDIO = typeof Audio === "function" ? new Audio() : null;
if (TTS_AUDIO) TTS_AUDIO.preload = "auto";
let TTS_RUN = 0, TTS_DOWN_UNTIL = 0;    // RUN bumps on every play/stop; DOWN = server failing, use browser voice for a minute
let TTS_END = null;                     // onend of what is playing now: also called when it gets interrupted (like speechSynthesis did)
const TTS_PRE = []; let TTS_PRE_N = 0;

// same cleanup as functions/_lib/tts.js normalizeText, plus dropping anything the server would refuse (emoji, Arabic)
function ttsClean(t){
  return String(t ?? "").replace(/[\[\]]|\|[^\]]*/g,"").replace(/[‘’ʼ`´]/g,"'").replace(/[“”«»]/g,'"')
    .replace(/[–—]/g," - ").replace(/…/g,"...").replace(/[^A-Za-z0-9À-ÿ .,!?;:'"()&%$#+=\/\-]/g," ").replace(/\s+/g," ").trim();
}
function ttsSplit(text){
  const out = [];
  String(text ?? "").split(/\n+/).forEach(para=>{
    ttsClean(para).replace(/([.!?]+["')]*)\s+/g, "$1\n").split("\n").forEach(s=>{
      s = s.trim(); if (!s) return;
      const prev = out[out.length-1];
      if (prev && (/\b(Mr|Mrs|Ms|Dr|St|Mt|vs|etc)\.$/.test(prev) || !/[A-Za-z]{2}/.test(s)) && prev.length + s.length < TTS_MAX){ out[out.length-1] = prev+" "+s; return; }
      while (s.length > TTS_MAX){
        let cut = s.lastIndexOf(", ", TTS_MAX); if (cut < 40) cut = s.lastIndexOf(" ", TTS_MAX); if (cut < 1) cut = TTS_MAX;
        out.push(s.slice(0, cut+1).trim()); s = s.slice(cut+1).trim();
      }
      if (/[A-Za-z]/.test(s)) out.push(s);
    });
  });
  return out;
}
function ttsLoad(t){
  let p = TTS_CLIPS.get(t);
  if (p) return p;                        // already fetched clips keep working offline
  if (!TTS_AUDIO || !t || Date.now() < TTS_DOWN_UNTIL || navigator.onLine === false) return Promise.resolve(null);
  p = fetch("/api/tts?text="+encodeURIComponent(t))
    .then(r=>{ if (!r.ok || !/audio/.test(r.headers.get("content-type")||"")) throw r.status; return r.blob(); })
    .then(b=>URL.createObjectURL(b))
    .catch(e=>{ if (e !== 400 && e !== 413){ TTS_CLIPS.delete(t); TTS_DOWN_UNTIL = Date.now()+60000; } return null; });
  TTS_CLIPS.set(t, p);
  if (TTS_CLIPS.size > TTS_KEEP){ const k = TTS_CLIPS.keys().next().value; TTS_CLIPS.get(k).then(u=>u && URL.revokeObjectURL(u)); TTS_CLIPS.delete(k); }
  return p;
}
function prefetchSpeech(texts){
  if (!TTS_AUDIO || (navigator.connection && navigator.connection.saveData)) return;
  [].concat(texts||[]).forEach(x=>ttsSplit(x).forEach(t=>{ if (!TTS_CLIPS.has(t) && !TTS_PRE.includes(t)) TTS_PRE.push(t); }));
  ttsPump();
}
function ttsPump(){
  while (TTS_PRE_N < 2 && TTS_PRE.length){ TTS_PRE_N++; ttsLoad(TTS_PRE.shift()).finally(()=>{ TTS_PRE_N--; ttsPump(); }); }
}

// fallback: the device voice, preferring the natural/online ones, a little slower than default
let VOICE = null;
function pickVoice(){
  const vs = speechSynthesis.getVoices().filter(v=>/^en/i.test(v.lang)), us = vs.filter(v=>/en[-_]US/i.test(v.lang));
  VOICE = us.find(v=>/natural/i.test(v.name)) || us.find(v=>/online/i.test(v.name)) || vs.find(v=>/natural|online/i.test(v.name))
       || us.find(v=>/Google US English/i.test(v.name)) || us.find(v=>/samantha|aria|jenny/i.test(v.name))
       || us[0] || vs.find(v=>/en[-_]GB/i.test(v.lang)) || vs[0] || null;
}
if ("speechSynthesis" in window){ pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function ttsBrowser(t, slow, done){
  if (!("speechSynthesis" in window)){ done(); return; }
  const u = new SpeechSynthesisUtterance(t);
  u.lang = "en-US"; u.rate = slow ? .7 : .9; if (VOICE) u.voice = VOICE;
  u.onend = u.onerror = done;
  speechSynthesis.speak(u);
}
function ttsPlayOne(t, slow, run, done){
  const fin = ()=>{ if (run === TTS_RUN) done(); };
  const toBrowser = ()=>{ if (run !== TTS_RUN) return; if (TTS_AUDIO) TTS_AUDIO.onended = TTS_AUDIO.onerror = null; ttsBrowser(t, slow, fin); };
  let late = false;
  const timer = setTimeout(()=>{ late = true; toBrowser(); }, TTS_WAIT);   // slow network: don't keep the learner waiting
  ttsLoad(t).then(url=>{
    clearTimeout(timer);
    if (late || run !== TTS_RUN) return;
    if (!url) return toBrowser();
    const a = TTS_AUDIO;
    a.onended = fin; a.onerror = toBrowser;
    a.defaultPlaybackRate = slow ? TTS_SLOW : 1;
    a.src = url;
    a.preservesPitch = a.mozPreservesPitch = a.webkitPreservesPitch = true;
    a.playbackRate = slow ? TTS_SLOW : 1;
    const pr = a.play();
    if (pr) pr.catch(e=>{ if (e && e.name !== "AbortError") toBrowser(); });
  });
}
function stopSpeak(){
  TTS_RUN++;
  const end = TTS_END; TTS_END = null; if (end) end();
  if (TTS_AUDIO){ TTS_AUDIO.onended = TTS_AUDIO.onerror = null; TTS_AUDIO.pause(); }
  if ("speechSynthesis" in window) speechSynthesis.cancel();
}
function speakQueue(texts, rate = 0.92, onend){
  stopSpeak();
  const run = TTS_RUN, slow = rate < 0.8, list = [].concat(texts||[]).flatMap(x=>ttsSplit(x));
  let i = 0;
  TTS_END = onend || null;
  const step = ()=>{
    if (run !== TTS_RUN) return;
    if (i >= list.length){ TTS_END = null; if (onend) onend(); return; }
    const t = list[i++];
    if (list[i]) ttsLoad(list[i]);          // next sentence downloads while this one plays
    ttsPlayOne(t, slow, run, step);
  };
  step();
}
function speak(text, rate = 0.92, onend){ speakQueue([text], rate, onend); }
function canSpeak(){ return !!TTS_AUDIO || "speechSynthesis" in window; }
// iOS only lets an <audio> play later (after a fetch) if it was started once inside a tap: play 1 silent sample on the first tap
function ttsUnlock(){
  removeEventListener("pointerdown", ttsUnlock, true);
  const a = TTS_AUDIO; if (!a || a.src) return;
  a.src = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==";
  const pr = a.play(); if (pr) pr.then(()=>{ if (a.src.startsWith("data:")) a.pause(); }).catch(()=>{});
}
addEventListener("pointerdown", ttsUnlock, true);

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
    stopSpeak();
    rec = new SR(); ACTIVE_REC = rec;
    rec.lang = lang; rec.continuous = continuous; rec.interimResults = true;
    const base = target && target.value ? target.value.trim()+" " : "";
    let fin = "";
    const label = btn.innerHTML;
    rec.onresult = e=>{
      let tmp = "";
      for (let i = e.resultIndex; i < e.results.length; i++){
        const r = e.results[i];
        if (r.isFinal) fin += r[0].transcript.trim()+" "; else tmp += r[0].transcript;
      }
      if (target) target.value = base + fin + tmp;
      if (note && !target) note.textContent = (fin+tmp).trim();
    };
    rec.onstart = ()=>{ btn.classList.add("on"); btn.innerHTML = ic("square","fill") + " وقّف"; if (note && target) note.textContent = "بسمعك…"; };
    rec.onerror = e=>{ if (note) note.textContent = e.error==="not-allowed" ? "اسمح للمتصفح يستخدم المايك (علامة القفل جنب اللينك)." :
                         e.error==="no-speech" ? "مسمعتش حاجة، جرّب تاني." : "مشكلة في المايك: "+e.error; };
    rec.onend = ()=>{
      btn.classList.remove("on"); btn.innerHTML = label; rec = null; ACTIVE_REC = null;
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

function esc(s){ return String(s).replace(EMOJI,"").replace(/[&<>"]/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])); }
function shuffle(a){ return a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]); }
function trackOf(id){ return TRACKS.find(t=>t.id===id.split("-")[0]); }
function lessonById(id){ return LESSONS.find(l=>l.id===id); }
function nextLesson(){ return ORDER.map(lessonById).find(l=>l && !S.done[l.id]); }
