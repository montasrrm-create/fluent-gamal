// ===== practice ONE exercise type (practice.html?type=…) + the home tiles that open it (index.html) =====
// No new questions: the items are the steps of our own lessons (built-ins in data/*.js, plus uploaded lessons the user
// may open), classified by type. Pool order: lessons already done first (familiar words), then the learner's level,
// then the next level up, then the rest. Wrong answers and skips go to review with the SAME keys as js/lesson.js, so
// one sentence never shows up twice in «غلطاتك» / «سبتها لبعدين».
const PRAC_TYPES = [
  {k:"story", ic:"book-open", name:"القصص", hint:"قصة تسمعها وتقراها، وبعدين أسئلة فهم", unit:["قصة","قصص"]},
  {k:"words", ic:"brain", name:"الكلمات", hint:"كلمة بالإنجليزي، واختار معناها", unit:["كلمة","كلمات"]},
  {k:"gaps", ic:"pencil-line", name:"كمّل الجملة", hint:"اختار الكلمة اللي ناقصة من الجملة", unit:["جملة","جمل"]},
  {k:"quiz", ic:"circle-help", name:"اختار الصح", hint:"سؤال وكذا اختيار، وبعدها الشرح", unit:["سؤال","أسئلة"]},
  {k:"order", ic:"list-ordered", name:"رتّب الجملة", hint:"رتّب الكلمات عشان تكوّن الجملة", unit:["جملة","جمل"]},
  {k:"translate", ic:"languages", name:"ترجم", hint:"من العربي للإنجليزي، كتابة أو بالمايك", unit:["جملة","جمل"]},
  {k:"shadow", ic:"mic-vocal", name:"قول ورايا", hint:"اسمع الجملة وقولها بصوتك", unit:["جملة","جمل"]},
  {k:"grammar", ic:"dumbbell", name:"القواعد", hint:"شرح القاعدة، وبعدين أسئلة سريعة", unit:["قاعدة","قواعد"], href:"grammar.html"},
];
const PRAC_N = 8;                       // items in one round (a story round = 1 story + its questions)
const PRAC_CACHE = "fv-prac-n";         // per uploaded lesson: how many items of each type (home counts, no body fetch)

/** CEFR position; "B1+" sits between B1 and B2 */
const pracLv = lv=>{ lv = String(lv || "B1"); const i = CEFR.indexOf(lv.replace("+", "")); return (i < 0 ? 2 : i) + (lv.endsWith("+") ? .5 : 0); };
/** an explicit (+18) track only for a learner who chose it and confirmed their age (the lesson page asks the same) */
const pracOk = id=>{ const t = trackOf(id); if (!t) return false; if (!isExplicit(t)) return true;
  return !!(S.profile && S.profile.adult && interests().includes(t.id)); };
/** lower rank = asked first: done lessons, then the learner's level, the next level up, lower levels, the rest */
function pracRank(id, lvl){
  if (S.done[id]) return 0;
  const want = pracLv(typeof startLevel === "function" ? startLevel() : "A2"), d = pracLv(lvl) - want;
  return d >= 0 && d < 1 ? 1 : d >= 1 && d < 2 ? 2 : d < 0 ? 3 : 4;
}
/** the items of one type a lesson has (opinion questions — correct index -1 — have no right answer: skipped) */
function pracItems(L, k){
  const at = (a, f = ()=>true)=>(a || []).map((x, i)=>({L, i, x})).filter(o=>f(o.x));
  if (k === "story") return L.story && L.story.text ? [{L}] : [];
  if (k === "words") return at(L.words, w=>w && w[0] && w[1]);
  if (k === "gaps") return at(L.gaps, g=>g && /___/.test(g[0]));
  if (k === "quiz") return at(L.quiz, q=>q && q[2] !== -1 && q[1] && q[1][q[2]] != null);
  if (k === "order") return at(L.order, o=>!!(typeof o === "string" ? o : Array.isArray(o) ? o[0] : o && o.en));
  if (k === "translate") return at(L.translate, t=>t && t.ar && t.en);
  if (k === "shadow") return at(L.shadow, s=>!!s);
  return [];
}
const pracCounts = L=>Object.fromEntries(PRAC_TYPES.filter(t=>!t.href).map(t=>[t.k, pracItems(L, t.k).length]));
const pracCache = ()=>{ try { return JSON.parse(localStorage.getItem(PRAC_CACHE) || "{}") || {}; } catch { return {}; } };

/** items available per type for this user: built-ins + uploaded lessons they may open whose counts this device knows */
function practiceCounts(){
  const n = {}, add = c=>Object.keys(c).forEach(k=>n[k] = (n[k] || 0) + (c[k] || 0));
  LESSONS.filter(L=>pracOk(L.id)).forEach(L=>add(pracCounts(L)));
  const cache = pracCache(), built = new Set(LESSONS.map(L=>L.id));
  if (typeof allLessons === "function") allLessons().forEach(l=>{ if (l.remote && !l.locked && !built.has(l.id) && cache[l.id] && pracOk(l.id)) add(cache[l.id]); });
  n.grammar = typeof allUnits === "function" ? allUnits().length : (typeof GRAMMAR !== "undefined" ? GRAMMAR.length : 0);
  return n;
}
/** "12 جملة" / "5 جمل" (Arabic counted noun: plural for 3-10, singular otherwise) */
const pracNum = (n, [one, many])=>`<bdi>${n}</bdi> ${n >= 2 && n <= 10 ? many : one}`;

/** home section: one tile per exercise type (index.html, under the Pro teaser) */
function practiceHomeHTML(){
  const n = practiceCounts();
  const tiles = PRAC_TYPES.filter(t=>t.href || n[t.k]).map(t=>`<a class="prac-tile" href="${t.href || "practice.html?type=" + t.k}">
      <span class="tile-ic lg">${ic(t.ic)}</span><b>${t.name}</b><span class="hint">${t.hint}</span>
      <span class="prac-n">${pracNum(n[t.k] || 0, t.unit)}</span></a>`).join("");
  return `<h2 class="sec-title">اتمرّن على نوع واحد</h2>
    <p class="hint prac-sub">مش فايق لدرس كامل؟ اختار نوع تمرين واحد، وهنجيبلك أسئلته من دروسنا.</p>
    <div class="prac-grid">${tiles}</div>`;
}

// ===== the session (practice.html only) =====
(function(){
  const main = document.getElementById("main");
  if (!main || !main.hasAttribute("data-practice")) return;
  const type = new URLSearchParams(location.search).get("type");
  const TY = PRAC_TYPES.find(t=>t.k === type && !t.href);
  if (type === "grammar"){ location.replace("grammar.html"); return; }
  document.body.classList.add("focus");
  if (!TY){
    main.innerHTML = `<div class="card empty-state fade-in"><div class="badge-ic">${ic("search")}</div><h2>نوع التمرين ده مش موجود</h2>
      <p class="muted">يمكن اللينك قديم. اختار نوع تمرين من الرئيسية.</p><a class="primary wide" href="index.html">${ic("house")}<span>ارجع للرئيسية</span></a></div>`;
    return;
  }
  document.title = `${TY.name} — FluentVibes`;

  // ---- focus bar (top: ✕ + progress) and the one bottom button, like review.html ----
  const bar = document.createElement("header"); bar.id = "focusbar"; bar.className = "focusbar";
  bar.innerHTML = `<div class="in"><a class="icon-btn" href="index.html" aria-label="اخرج من التمرين">${ic("x")}</a>
    <div class="bar"><div id="rbar"></div></div><span class="sname" id="count"></span></div>`;
  document.body.prepend(bar);
  const nav = document.createElement("div"); nav.className = "review-btns"; nav.id = "rbtns"; nav.innerHTML = `<div class="in" id="btns"></div>`;
  document.body.append(nav);
  syncHeader();
  const btns = document.getElementById("btns");
  const progress = (done, n)=>{ document.getElementById("count").textContent = n ? `${Math.min(done + 1, n)}/${n}` : "";
    document.getElementById("rbar").style.width = n ? (done / n * 100) + "%" : "0%"; };

  // ---- the pool: built-ins + uploaded lessons the user may open (bodies fetched once per page, capped) ----
  let remote = [];
  const seen = new Set();               // items already asked on this page: "جولة تانية" brings new ones first
  const wait = (p, ms)=>Promise.race([p, new Promise(r=>setTimeout(r, ms))]);
  async function loadRemote(){
    if (typeof CONTENT === "undefined" || typeof allLessons !== "function") return [];
    const first = new Promise(r=>document.addEventListener("content-change", r, {once:true}));
    const all = CONTENT.load();
    await wait(first, 3000);
    if (!CONTENT.state.items.some(i=>i.kind === "lesson")) return [];
    await wait(all, 4000);              // the plan (Pro or not) is known after sign-in: then locked items drop out
    const built = new Set(LESSONS.map(L=>L.id));
    const metas = allLessons().filter(l=>l.remote && !l.locked && !built.has(l.id) && pracOk(l.id))
      .map(l=>({l, r:pracRank(l.id, l.level), x:Math.random()})).sort((a,b)=>a.r - b.r || a.x - b.x).slice(0, 10).map(o=>o.l);
    const got = [];
    await wait(Promise.all(metas.map(m=>CONTENT.item(m.id).then(j=>{ if (j && j.data && j.data.id) got.push(j.data); }, ()=>{}))), 6000);
    try { const c = pracCache(); got.forEach(L=>c[L.id] = pracCounts(L)); localStorage.setItem(PRAC_CACHE, JSON.stringify(c)); } catch {}
    return got;
  }
  const lessons = ()=>[...LESSONS.filter(L=>pracOk(L.id)), ...remote];
  const keyOf = it=>`${it.L.id}:${type}:${it.i == null ? "" : it.i}`;

  /** ~8 items: the best-ranked lessons first, one item from each in turn (variety), never more lessons than needed */
  function pick(){
    const ranked = lessons().map(L=>({L, r:pracRank(L.id, L.lvl || L.level), x:Math.random()})).sort((a,b)=>a.r - b.r || a.x - b.x).map(o=>o.L);
    if (type === "story"){
      const withQ = ranked.filter(L=>pracItems(L, "story").length);
      const L = withQ.find(L=>!seen.has(L.id + ":story:") && pracItems(L, "quiz").length) || withQ.find(L=>!seen.has(L.id + ":story:")) || withQ[0];
      if (!L) return [];
      return [{L, story:1}, ...pracItems(L, "quiz")];
    }
    const fresh = ranked.map(L=>shuffle(pracItems(L, type).filter(it=>!seen.has(keyOf(it))))).filter(g=>g.length);
    const groups = fresh.reduce((s, g)=>s + g.length, 0) >= PRAC_N ? fresh : ranked.map(L=>shuffle(pracItems(L, type))).filter(g=>g.length);
    const out = []; let width = Math.min(4, groups.length);
    while (out.length < PRAC_N && groups.some(g=>g.length)){
      let took = false;
      for (let k = 0; k < width && out.length < PRAC_N; k++) if (groups[k].length){ out.push(groups[k].shift()); took = true; }
      if (!took){ if (width >= groups.length) break; width++; }
    }
    return shuffle(out);
  }

  // ---- shared bits (same look and wording as the lesson) ----
  const fbOk = t=>`${ic("circle-check")}<span>${t}</span>`, fbBad = t=>`${ic("circle-x")}<span>${t}</span>`;
  const helpRow = (hint = true)=>`<div class="help-row">${hint ? `<button type="button" class="txt" data-help="hint">${ic("lightbulb")}<span>لمحة</span></button>` : ""}<button type="button" class="txt" data-help="show">${ic("eye")}<span>مش عارف، وريني الإجابة</span></button></div>`;
  const initials = en=>`بتبدأ كده:<bdi class="en help-en" dir="ltr">${esc(en.trim().split(/\s+/).map((w,k)=>k === 0 ? w : w[0] + "…").join(" "))}</bdi>`;
  const revealBox = en=>`<div class="aibox neutral"><div class="aihead">${ic("eye")}<span>ولا يهمك، دي الإجابة. اسمعها وقولها بصوت عالي.</span></div>
    <div class="fixrow"><button class="say-line" data-say="${esc(en)}">${ic("volume-2")}<span class="en">${esc(en)}</span></button></div>
    <p class="ainote">اتحفظت في «سبتها لبعدين» في المراجعة، ترجعلها وقت ما تحب.</p></div>`;
  function wireHelp(c, {hint, reveal}){
    const row = c.querySelector(".help-row"); if (!row) return;
    const h = row.querySelector("[data-help=hint]");
    if (h) h.onclick = ()=>{ h.outerHTML = `<span class="help-hint">${ic("lightbulb")}<span>${hint()}</span></span>`; };
    const s = row.querySelector("[data-help=show]"); if (s) s.onclick = ()=>{ row.remove(); reveal(); };
  }
  const wireSay = el=>el.querySelectorAll("[data-say]").forEach(b=>b.onclick = ()=>speak(b.dataset.say, .9));
  const stopMic = ()=>{ if (typeof ACTIVE_MIC !== "undefined" && ACTIVE_MIC && ACTIVE_MIC.stop) ACTIVE_MIC.stop(); };
  const orderPair = item=>typeof item === "string" ? [item, ""] : Array.isArray(item) ? item : [item.en, item.ar];

  // ---- one round ----
  let items = [], idx = 0, right = 0, asked = 0, roundXP = 0, cur = null;
  const xp = (n, msg)=>{ roundXP += n; addXP(n); sfx("ok"); toast(`${msg ? msg + " · " : ""}+${n}`, "xp"); };

  async function boot(){
    main.innerHTML = `<div class="mq"><div class="skel" style="height:22px;width:40%"></div><div class="skel" style="height:34px;width:75%"></div><div class="skel" style="height:220px"></div></div>`;
    btns.innerHTML = ""; progress(0, 0);
    remote = await loadRemote().catch(()=>[]);
    round();
  }
  function round(){
    items = pick(); idx = 0; right = 0; asked = 0; roundXP = 0;
    if (!items.length){
      main.innerHTML = `<div class="card empty-state fade-in"><div class="badge-ic">${ic(TY.ic)}</div><h2>مفيش تمارين من النوع ده دلوقتي</h2>
        <p class="muted">جرّب نوع تاني من الرئيسية، أو كمّل مسارك.</p><a class="primary wide" href="index.html">${ic("house")}<span>ارجع للرئيسية</span></a></div>`;
      btns.innerHTML = ""; syncNav(); return;
    }
    items.forEach(it=>seen.add(it.story ? it.L.id + ":story:" : keyOf(it)));
    const say = [];
    items.forEach(({L, i, story})=>{
      if (story) say.push(L.story.title, L.story.text.replace(/\[([^\]|]+)(?:\|[^\]]+)?\]/g, "$1"));
      else if (type === "words") say.push(L.words[i][0]);
      else if (type === "gaps") say.push(L.gaps[i][0].replace("___", L.gaps[i][1]));
      else if (type === "order") say.push(orderPair(L.order[i])[0]);
      else if (type === "translate") say.push(L.translate[i].en);
      else if (type === "shadow") say.push(L.shadow[i]);
    });
    prefetchSpeech(say.filter(Boolean));
    show();
  }
  /** the bottom button: «تخطّى» while the item is open (saved for later), «كمّل» once it is answered */
  function setBtn(){
    if (!cur) return;
    const last = idx === items.length - 1;
    if (cur.story) btns.innerHTML = `<button class="primary" id="nx"><span>${items.length > 1 ? "يلا على أسئلة القصة" : "خلّصت القصة"}</span>${ic("chevron-left")}</button>`;
    else if (cur.settled) btns.innerHTML = `<button class="primary" id="nx"><span>${last ? "شوف نتيجتك" : "كمّل"}</span>${ic("chevron-left")}</button>`;
    else btns.innerHTML = `<button class="secondary" id="nx">${ic("chevrons-left")}<span>تخطّى، سيبه لبعدين</span></button>`;
    document.getElementById("nx").onclick = leave;
    syncNav();
  }
  function settle(good){
    if (!cur || cur.settled) return;
    cur.settled = true; if (good) right++;
    const card = document.querySelector("#main .card.fade-in"); if (cur.why && card) addWhy(card, cur.why);   // every question ends with its explanation
    setBtn();
  }
  function leave(){
    if (cur && !cur.settled && cur.skip){ cur.skip(); toast("اتحفظت في «سبتها لبعدين» في المراجعة", "info"); }
    if (cur && cur.story && !cur.read){ cur.read = true; xp(5, "قريت القصة"); }
    stopSpeak(); closeSheet(); stopMic();
    idx++; show();
  }
  function show(){
    progress(idx, items.length);
    if (idx >= items.length) return end();
    const it = items[idx];
    cur = {story: !!it.story, settled: !!it.story};
    if (!it.story) asked++;
    main.innerHTML = `<div class="mq" id="mq"></div>`;
    const box = document.getElementById("mq");
    if (it.story) storyCard(box, it.L);
    else ({story:quizCard, words:wordsCard, gaps:gapCard, quiz:quizCard, order:orderCard, translate:translateCard, shadow:shadowCard})[type](box, it.L, it.i);
    setBtn();
    scrollTo({top:0, behavior:"instant"});
  }
  function end(){
    cur = null;
    const n = asked, good = right;
    progress(1, 1); document.getElementById("count").textContent = "";
    const great = n && good / n >= .8;
    main.innerHTML = `<div class="flash-wrap"><div class="flash prac-end"><div class="badge-ic ok pop">${ic(great ? "trophy" : n ? "dumbbell" : "circle-check")}</div>
      <h2>${great ? "برافو عليك" : n ? "كويس إنك اتمرّنت" : "خلّصت القصة"}</h2>
      ${n ? `<p class="muted">جاوبت <bdi>${good}</bdi> صح من <bdi>${n}</bdi>.</p>` : ""}
      ${roundXP ? `<p class="xp-line">${ic("star","fill t-reward")}<b>+${roundXP}</b> نقطة</p>` : ""}
      ${n && good < n ? `<p class="hint">الأسئلة اللي غلطت فيها أو سبتها مستنياك في المراجعة.</p>` : ""}</div></div>`;
    btns.innerHTML = `<a class="secondary" href="index.html">${ic("house")}<span>الرئيسية</span></a><button class="primary" id="again">${ic("rotate-ccw")}<span>جولة تانية</span></button>`;
    document.getElementById("again").onclick = round;
    if (great) confetti();
    sfx("win"); syncNav(); setTimeout(()=>flushCelebrations(), 600);
  }
  const srcLine = L=>`<span class="hint">من: ${arT(L.ar)}</span>`;
  const qhead = (L, label)=>`<div class="qtype">${ic(TY.ic)}<span>${label || TY.name}</span>${srcLine(L)}</div>`;

  // ---- story: tappable words + play, then the lesson's quiz as comprehension ----
  function storyCard(box, L){
    const T = trackOf(L.id);
    const wordMap = {}; (L.words||[]).forEach(w=>wordMap[w[0].toLowerCase()] = w);
    const glossMap = {}; (L.gloss||[]).forEach(g=>glossMap[g[0].toLowerCase()] = g);
    const lookup = k=>{
      if (wordMap[k]) return wordMap[k];
      if (glossMap[k]) return glossMap[k];
      const base = k.replace(/(ies)$/,"y").replace(/(es|s|ed|d)$/,"");
      return Object.values(wordMap).find(w=>{ const t = w[0].toLowerCase(); return t.startsWith(base) || t.startsWith(k) || k.startsWith(t.split(/[ (/]/)[0]); });
    };
    const paras = L.story.text.split(/\n\s*\n/).map(p=>"<p>" + esc(p).replace(/\[([^\]|]+)(?:\|([^\]]+))?\]/g,
      (m, disp, key)=>`<button class="w" data-k="${(key||disp).toLowerCase()}">${disp}</button>`) + "</p>").join("");
    const nq = items.length - 1;
    box.innerHTML = `<div class="fade-in prac-story"><div class="eyebrow">${T ? trackIcon(T) + `<span>${T.name}</span>` : ""}${(L.lvl || L.level) ? `<span class="lvbadge">${L.lvl || L.level}</span>` : ""}</div>
      <h1>${arT(L.ar)}</h1>
      <p class="muted">اسمع القصة الأول، وبعدين اقراها.${nq ? ` بعدها ${pracNum(nq, ["سؤال","أسئلة"])} عن اللي حصل فيها.` : ""}</p>
      <div class="audiobar"><button class="secondary play-btn" data-play>${ic("play","fill")}<span>اسمع القصة</span></button>
        <button class="speed" data-speed aria-pressed="false" title="قراءة أبطأ">${ic("snail")}<span>أبطأ</span></button></div>
      <p class="hint">${ic("hand")} دوس على أي كلمة <span class="w demo">ملوّنة</span> ومعناها هيطلع تحت.</p>
      <article class="card story en"><h3>${esc(L.story.title)}</h3>${paras}</article></div>`;
    const plain = L.story.text.replace(/\[([^\]|]+)(?:\|[^\]]+)?\]/g, "$1");
    const pb = box.querySelector("[data-play]"), sp = box.querySelector("[data-speed]");
    let slow = false, playing = false;
    const setP = v=>{ playing = v; pb.innerHTML = v ? `${ic("pause","fill")}<span>وقّف</span>` : `${ic("play","fill")}<span>اسمع القصة</span>`; pb.classList.toggle("on", v); };
    const read = ()=>speakQueue([L.story.title, plain], slow ? .75 : .92, ()=>setP(false));
    pb.onclick = ()=>{ if (playing){ stopSpeak(); setP(false); return; } read(); setP(true); };
    sp.onclick = ()=>{ slow = !slow; sp.classList.toggle("on", slow); sp.setAttribute("aria-pressed", slow);
      toast(slow ? "هيقرا أبطأ" : "السرعة العادية", "info"); if (playing){ stopSpeak(); read(); setP(true); } };
    box.querySelectorAll(".story .w").forEach(w=>w.onclick = ()=>{
      const d = lookup(w.dataset.k);
      document.querySelectorAll(".w.on").forEach(x=>x.classList.remove("on")); w.classList.add("on");
      speak(w.textContent, .85);
      openSheet(d ? d[0] : w.textContent, d ? d[1] : "", d ? d[2] : "");
      requestAnimationFrame(()=>{ const sh = document.getElementById("sheet").getBoundingClientRect(), r = w.getBoundingClientRect();
        const limit = innerHeight - (sh.height + (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--navh"))||70) + 20);
        if (r.bottom > limit) scrollBy({top: r.bottom - limit, behavior:"smooth"}); });
    });
  }

  // ---- words: English word → pick the Arabic meaning among 4 ----
  function wordsCard(box, L, i){
    const w = L.words[i];
    const others = [...new Set(shuffle(L.words.filter(x=>x !== w && x[1] !== w[1])).map(x=>x[1]))];
    if (others.length < 3) shuffle(lessons().flatMap(x=>x.words || [])).forEach(x=>{ if (others.length < 3 && x[1] && x[1] !== w[1] && !others.includes(x[1])) others.push(x[1]); });
    const opts = shuffle([w[1], ...others.slice(0, 3)]);
    const key = `L:${L.id}:w:${w[0]}`, payload = {t:"mcq", ar:"معناها إيه؟", q:w[0], say:w[0], opts:opts.slice(), a:w[1], src:L.ar};
    box.innerHTML = `<div class="card fade-in">${qhead(L, "معناها إيه؟")}
      <button class="prac-word say" data-say="${esc(w[0])}">${ic("volume-2")}<span class="en">${esc(w[0])}</span></button>
      <div class="opts">${opts.map((o,k)=>`<button class="opt ar-opt" data-k="${k}">${esc(o)}</button>`).join("")}</div><div class="fb"></div>${helpRow(false)}<div class="fbw"></div></div>`;
    const c = box.firstElementChild, fb = c.querySelector(".fb");
    c.querySelector("[data-say]").onclick = ()=>speak(w[0], .85);
    const showRight = ()=>{ c.querySelectorAll(".opt").forEach(x=>{ if (opts[+x.dataset.k] === w[1]) x.classList.add("right"); x.disabled = true; });
      if (w[2]){ const fw = c.querySelector(".fbw"); fw.innerHTML = `<button class="say-line" data-say="${esc(w[2])}">${ic("volume-2")}<span class="en">${esc(w[2])}</span></button>`; wireSay(fw); } };
    cur.why = cur.why || payload.why; cur.skip = ()=>mistake(key, {...payload, skip:1});
    c.querySelectorAll(".opt").forEach(o=>o.onclick = ()=>{
      if (cur.settled) return;
      const good = opts[+o.dataset.k] === w[1];
      showRight(); c.querySelector(".help-row")?.remove();
      if (good){ fb.className = "fb ok"; fb.innerHTML = fbOk("صح"); xp(3); }
      else { mistake(key, payload); o.classList.add("wrongpick"); fb.className = "fb bad"; fb.innerHTML = fbBad("الإجابة الصح متعلّم عليها بالأخضر"); sfx("bad"); }
      settle(good);
    });
    wireHelp(c, {reveal: ()=>{ if (cur.settled) return; mistake(key, {...payload, skip:1}); showRight();
      fb.className = "fb"; fb.innerHTML = `${ic("eye")}<span>دي الإجابة. هترجعلك في المراجعة.</span>`; settle(false); }});
  }

  // ---- gaps: pick the missing word (the lesson's own answers are the choices) ----
  function gapCard(box, L, i){
    const g = L.gaps[i], opts = [...new Set(L.gaps.map(x=>x[1]))];
    if (opts.length < 2) lessons().flatMap(x=>(x.gaps || []).map(y=>y[1])).forEach(o=>{ if (opts.length < 4 && !opts.includes(o)) opts.push(o); });
    const full = g[0].replace("___", g[1]), key = `L:${L.id}:g:${i}`;
    const gapMistake = skip=>mistake(key, {t:"mcq", ar:"كمّل الجملة", q:g[0], opts:shuffle([g[1], ...shuffle(opts.filter(o=>o !== g[1])).slice(0,3)]), a:g[1], say:full, why:gapWhy(L, i), src:L.ar, ...(skip ? {skip:1} : {})});
    box.innerHTML = `<div class="card fade-in">${qhead(L)}<div class="en q strong">${esc(g[0]).replace("___", '<span class="gap">?</span>')}</div>
      <div class="bank">${shuffle(opts).map(o=>`<button class="chip">${esc(o)}</button>`).join("")}</div><div class="fb"></div>${helpRow(false)}</div>`;
    const c = box.firstElementChild, fb = c.querySelector(".fb");
    let tries = 0;
    cur.why = gapWhy(L, i);
    cur.skip = ()=>gapMistake(1);
    const fill = ()=>{ c.querySelector(".gap").textContent = g[1]; c.querySelector(".bank").style.display = "none"; c.querySelector(".help-row")?.remove(); };
    wireHelp(c, {reveal: ()=>{ if (cur.settled) return; gapMistake(1); fill();
      fb.className = "fb"; fb.innerHTML = `${ic("eye")}<span>الإجابة: <span class="en">${esc(g[1])}</span>. هترجعلك في المراجعة.</span>`; speak(full); settle(false); }});
    c.querySelectorAll(".chip").forEach(ch=>ch.onclick = ()=>{
      if (cur.settled) return; tries++;
      if (ch.textContent === g[1]){ fill(); fb.className = "fb ok"; fb.innerHTML = fbOk("صح"); xp(tries === 1 ? 5 : 2, tries === 1 ? "من أول مرة" : ""); speak(full); settle(tries === 1); }
      else { if (tries === 1) gapMistake(); fb.className = "fb bad"; fb.innerHTML = fbBad("مش دي، فكّر في المعنى والزمن"); ch.classList.add("used"); sfx("bad"); }
    });
  }

  // ---- quiz: one question, then the explanation (story rounds use these as comprehension) ----
  function quizCard(box, L, i){
    const q = L.quiz[i], key = `L:${L.id}:q:${i}`, payload = {t:"mcq", ar:"اختار الصح", q:q[0], opts:q[1].slice(), a:q[1][q[2]], why:q[3]||"", src:L.ar};
    box.innerHTML = `<div class="card fade-in">${type === "story" ? `<div class="qtype">${ic("circle-help")}<span>سؤال عن القصة</span>${srcLine(L)}</div>` : qhead(L)}
      <div class="en q strong">${esc(q[0])}</div><div class="opts">${q[1].map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}</div>
      <div class="fb"></div>${helpRow(false)}</div>`;
    const c = box.firstElementChild, fb = c.querySelector(".fb");
    cur.why = q[3];
    const lock = ()=>{ c.querySelectorAll(".opt").forEach(x=>x.disabled = true); c.querySelector(`.opt[data-k="${q[2]}"]`).classList.add("right"); c.querySelector(".help-row")?.remove(); };
    cur.why = cur.why || payload.why; cur.skip = ()=>mistake(key, {...payload, skip:1});
    c.querySelectorAll(".opt").forEach(o=>o.onclick = ()=>{
      if (cur.settled) return; const k = +o.dataset.k, good = k === q[2];
      lock();
      if (good){ fb.className = "fb ok"; fb.innerHTML = fbOk("صح"); xp(5); }
      else { mistake(key, payload); o.classList.add("wrongpick"); fb.className = "fb bad"; fb.innerHTML = fbBad("الإجابة الصح متعلّم عليها بالأخضر"); sfx("bad"); }
      settle(good);
    });
    wireHelp(c, {reveal: ()=>{ if (cur.settled) return; mistake(key, {...payload, skip:1}); lock();
      fb.className = "fb"; fb.innerHTML = `${ic("eye")}<span>دي الإجابة. هترجعلك في المراجعة.</span>`; settle(false); }});
  }

  // ---- order: tap the English words in order (checks itself when the last word is placed) ----
  function orderCard(box, L, i){
    const [sent, ar] = orderPair(L.order[i]), words = sent.split(" "), key = `L:${L.id}:o:${i}`, payload = {t:"order", en:sent, ar:ar||"", why:L.order[i].why||"", src:L.ar};
    box.innerHTML = `<div class="card has-reset fade-in">${qhead(L)}${ar ? `<div class="q ar-q" style="padding-inline-end:48px">${arT(ar)}</div>` : `<div class="hint">رتّب الكلمات دي</div>`}
      <button class="icon-btn sm reset-ic" data-a="reset" aria-label="من الأول" title="من الأول">${ic("rotate-ccw")}</button>
      <div class="built"></div><div class="bank"></div><div class="fb"></div>${helpRow()}</div>`;
    const c = box.firstElementChild, built = c.querySelector(".built"), bank = c.querySelector(".bank"), fb = c.querySelector(".fb");
    let tries = 0;
    cur.why = cur.why || payload.why; cur.skip = ()=>mistake(key, {...payload, skip:1});
    const close = ()=>{ bank.style.display = "none"; c.querySelector(".reset-ic")?.remove(); c.querySelector(".help-row")?.remove(); };
    wireHelp(c, {hint: ()=>initials(sent), reveal: ()=>{ if (cur.settled) return; mistake(key, {...payload, skip:1});
      built.innerHTML = words.map(w=>`<button class="chip">${esc(w)}</button>`).join(""); close();
      fb.className = "fb"; fb.innerHTML = `${ic("eye")}<span>دي الإجابة. هترجعلك في المراجعة.</span>`; speak(sent); settle(false); }});
    function fill(){ built.innerHTML = ""; bank.innerHTML = "";
      shuffle(words).forEach(w=>{ const ch = document.createElement("button"); ch.className = "chip"; ch.textContent = w; bank.append(ch);
        ch.onclick = ()=>{ if (cur.settled) return; reserveBuilt(built, words); const b = document.createElement("button"); b.className = "chip"; b.textContent = w; built.append(b); ch.classList.add("used");
          b.onclick = ()=>{ if (cur.settled) return; b.remove(); ch.classList.remove("used"); fb.innerHTML = ""; fb.className = "fb"; };
          if (built.children.length === words.length) check(); }; });
      holdBuilt(built, words); }
    fill();
    c.querySelector("[data-a=reset]").onclick = ()=>{ if (!cur.settled){ fill(); fb.innerHTML = ""; fb.className = "fb"; } };
    function check(){
      if (cur.settled) return; tries++;
      if ([...built.children].map(x=>x.textContent).join(" ") === sent){ close(); fb.className = "fb ok"; fb.innerHTML = fbOk("ممتاز"); xp(tries === 1 ? 8 : 3); speak(sent); settle(tries === 1); }
      else { if (tries === 1) mistake(key, payload);
        fb.className = "fb bad"; fb.innerHTML = fbBad(tries >= 2 ? "الصح: <span class=\"en\">" + esc(sent) + "</span>" : "قريب. دوس على الكلمة اللي في غير مكانها تشيلها"); sfx("bad"); }
    }
  }

  // ---- translate: Arabic → English, typed or said, checked by /api/check (any correct wording counts) ----
  function translateCard(box, L, i){
    const t = L.translate[i], key = `L:${L.id}:t:${i}`, payload = {t:"order", en:t.en, ar:t.ar, why:t.why||"", src:L.ar};
    box.innerHTML = `<div class="card fade-in">${qhead(L)}<div class="q ar-q">${arT(t.ar)}</div>
      <textarea class="en short" rows="2" dir="ltr" placeholder="اكتب الترجمة هنا…" aria-label="ترجمتك" autocapitalize="sentences" spellcheck="false"></textarea>
      <div class="act-row"><button class="secondary" data-check>${ic(AI_ON ? "wand-sparkles" : "languages")}<span>${AI_ON ? "صحّح" : "قارن بالأصلية"}</span></button><button class="mini-btn mic" aria-label="اتكلم">${ic("mic")}</button></div>
      <div class="hint" data-n></div><div class="aifb" aria-live="polite"></div>${helpRow()}</div>`;
    const c = box.firstElementChild, ta = c.querySelector("textarea"), btn = c.querySelector("[data-check]"), out = c.querySelector(".aifb");
    micButton({btn:c.querySelector(".mic"), note:c.querySelector("[data-n]"), target:ta});
    let tries = 0, scored = false;
    cur.why = cur.why || payload.why; cur.skip = ()=>mistake(key, {...payload, skip:1});
    wireHelp(c, {hint: ()=>initials(t.en), reveal: ()=>{
      stopMic(); if (scored) return; scored = true; mistake(key, {...payload, skip:1});
      out.innerHTML = revealBox(t.en); wireSay(out); speak(t.en, .9);
      btn.innerHTML = `${ic("wand-sparkles")}<span>صحّح إجابتي برضه</span>`; settle(false);
    }});
    btn.onclick = async ()=>{
      const answer = ta.value.trim();
      if (answer.split(/\s+/).length < 2){ toast("اكتب الجملة كلها الأول", "info"); ta.focus(); return; }
      tries++; busy(btn, true);
      let r = await aiCheck({mode:"translate", ar:t.ar, ref:t.en, answer, lvl:L.lvl||L.level}, L);
      if (!r.status && r.error !== "not_english"){ const lc = localCheck(answer, t.en); r = lc.status ? lc : {...r, ...lc}; }
      busy(btn, false);
      out.innerHTML = aiFeedback(r, {ref:t.en, answer}); wireSay(out);
      const st = r && r.status;
      if (st && !scored){ scored = true; c.querySelector(".help-row")?.remove();
        xp(st === "correct" ? (tries === 1 ? 8 : 4) : st === "close" ? 4 : 2, st === "correct" ? "ترجمة مظبوطة" : "");
        if (st !== "correct") mistake(key, payload);
        settle(st === "correct" || st === "close"); }
      else if (!st && r && r.local && !scored){ scored = true; c.querySelector(".help-row")?.remove();   // no AI: compared with the lesson's translation
        xp(r.local.score >= 85 ? 6 : 3); if (r.local.score < 60) mistake(key, payload); settle(r.local.score >= 85); }   // no AI verdict: compared with the lesson's translation, like the lesson
      if (st === "correct") sfx("ok"); else if (st) sfx("bad");
      btn.innerHTML = `${ic("rotate-ccw")}<span>${AI_ON ? "صحّح تاني" : "قارن تاني"}</span>`;
      setTimeout(()=>out.scrollIntoView({behavior:"smooth", block:"nearest"}), 80);
    };
  }

  // ---- shadow: listen, then say it (70% or more = right) ----
  function shadowCard(box, L, i){
    const sent = L.shadow[i], key = `L:${L.id}:s:${i}`;
    box.innerHTML = `<div class="card fade-in">${qhead(L)}<div class="en q strong">${esc(sent)}</div>
      <div class="act-row"><button class="secondary mic">${ic("mic")}<span>قول</span></button><button class="mini-btn say-btn">${ic("volume-2")}<span>اسمع</span></button><button class="mini-btn" data-slow title="اسمع أبطأ">${ic("snail")}<span>أبطأ</span></button></div>
      <div class="hint en" data-heard></div><div class="diff en"></div><div class="fb"></div>
      <div class="help-row"><button type="button" class="txt" data-skip>${ic("chevrons-left")}<span>مش قادر أقولها دلوقتي، تخطّاها</span></button></div></div>`;
    const c = box.firstElementChild;
    cur.skip = ()=>mistake(key, {t:"say", en:sent, src:L.ar, skip:1});
    c.querySelector("[data-skip]").onclick = ()=>{ if (cur.settled) return; stopMic(); leave(); };
    c.querySelector(".say-btn").onclick = ()=>speak(sent, .9);
    c.querySelector("[data-slow]").onclick = ()=>speak(sent, .7);
    let best = 0;
    micButton({btn:c.querySelector(".mic"), note:c.querySelector("[data-heard]"), continuous:false, onFinal:said=>{
      if (!said) return;
      const r = compareSpeech(sent, said), fb = c.querySelector(".fb");
      c.querySelector(".diff").innerHTML = r.html;
      fb.className = "fb " + (r.score >= 70 ? "ok" : "bad");
      fb.innerHTML = `<span class="score">${r.score}%</span><span>${r.score >= 90 ? "ممتاز" : r.score >= 70 ? "كويس جدًا" : "جرّب تاني. الكلمات الحمرا هي اللي ماتسمعتش صح"}</span>`;
      if (r.score >= 70 && best < 70){ xp(8); c.querySelector(".help-row")?.remove(); settle(true); } else if (r.score < 70) sfx("bad");
      best = Math.max(best, r.score);
    }});
  }

  // ---- AI check (same logic as js/lesson.js; copied because lesson.js keeps it inside its own closure) ----
  async function aiCheck(body, L){
    if (!AI_ON) return {error:"ai_off"};      // no AI for now: compared locally (common.js transCompareHTML)
    if (isExplicit(trackOf(L.id))) body.style = "slang";
    for (let attempt = 0; ; attempt++){
      if (navigator.onLine === false) return {error:"offline"};
      const ac = new AbortController(), tm = setTimeout(()=>ac.abort(), 25000);
      let res;
      try {
        const r = await fetch("/api/check", {method:"POST", headers:{"content-type":"application/json"}, body:JSON.stringify(body), signal:ac.signal});
        const j = await r.json().catch(()=>({}));
        res = r.ok ? j : {error: j.error === "ai_quota" ? "ai_quota" : r.status >= 500 ? "ai_down" : (j.error || "http_"+r.status)};
      } catch(e){ res = {error: e && e.name === "AbortError" ? "timeout" : navigator.onLine === false ? "offline" : "network"}; }
      finally { clearTimeout(tm); }
      if (res.error && attempt === 0 && /^(network|ai_down)$/.test(res.error)){ await new Promise(r=>setTimeout(r, 1200)); continue; }
      if (res.error && res.error !== "offline" && res.error !== "not_english" && window.logErr) logErr("check_" + res.error, (body.mode || "check") + " practice" + (attempt ? " after retry" : ""));
      return res;
    }
  }
  function localCheck(answer, ref){
    const c = compareSpeech(ref, answer);
    return c.score >= 100 ? {status:"correct", note:"إجابتك مطابقة للترجمة بالظبط.", src:"local"} : {local:c};
  }
  const AI_WHY = {offline:"إنت مش متصل بالنت دلوقتي، فالتصحيح بالـ AI مش متاح.",
    network:"الاتصال بالسيرفر اتقطع، فالتصحيح بالـ AI مالحقش يرد.", timeout:"التصحيح بالـ AI اتأخر جدًا في الرد.",
    ai_quota:"مصحّح الـ AI واقف مؤقتًا عندنا (المشكلة مش في النت عندك).", ai_down:"مصحّح الـ AI واقف مؤقتًا عندنا (المشكلة مش في النت عندك)."};
  function aiFeedback(r, {ref, answer}){
    const sayRow = (label, en)=>`<div class="fixrow"><span class="hint">${label}</span><button class="say-line" data-say="${esc(en)}">${ic("volume-2")}<span class="en">${esc(en)}</span></button></div>`;
    if (r && r.error === "ai_off" && r.local) return transCompareHTML(r.local, ref);
    if (!r || r.error || !r.status){
      if (r && r.error === "not_english") return `<div class="aibox neutral"><div class="aihead">${ic("info")}<span>اكتب الإجابة بالإنجليزي عشان نقدر نصحّحها.</span></div></div>`;
      const why = (r && AI_WHY[r.error]) || "مصحّح الـ AI مش متاح دلوقتي.";
      if (r && r.local) return `<div class="aibox neutral"><div class="aihead">${ic("info")}<span>${why} قارنّا إجابتك بالترجمة بتاعة الدرس:</span></div>
        <div class="cmp-line" dir="ltr">${r.local.html}</div>
        <p class="ainote">${r.local.score >= 80 ? "قريبة جدًا. الكلمات اللي متعلّم عليها ناقصة أو مختلفة عندك." : "الكلمات اللي متعلّم عليها ناقصة أو مختلفة عندك."} لو كتبتها بطريقة تانية صح، ممكن تكون صح برضه. دوس «صحّح تاني» بعد شوية يصحّحها الـ AI.</p>
        ${sayRow("الترجمة:", ref)}</div>`;
      return `<div class="aibox neutral"><div class="aihead">${ic("info")}<span>${why} إجابتك محفوظة، دوس «صحّح تاني» بعد شوية.</span></div>${ref ? sayRow("قارن بالترجمة دي:", ref) : ""}</div>`;
    }
    const head = {correct:["circle-check", "صح", "ok"], close:["triangle-alert","قريب جدًا","close"], wrong:["circle-x","محتاجة تتظبط","bad"]}[r.status];
    const alt = ref && r.status !== "correct" ? sayRow("ترجمة تانية صح:", ref) : ref && r.status === "correct" && answer && answer.toLowerCase().replace(/[.!?]$/,"") !== ref.toLowerCase().replace(/[.!?]$/,"") ? sayRow("ممكن تقولها كمان:", ref) : "";
    return `<div class="aibox ${head[2]}"><div class="aihead">${ic(head[0])}<b>${head[1]}</b></div><p class="ainote">${arT(r.note || "")}</p>
      ${r.wrong && r.right ? `<div class="wr-pair" dir="ltr"><span class="wr-bad">${ic("x")}<s class="en">${esc(r.wrong)}</s></span><span class="wr-good">${ic("check")}<b class="en">${esc(r.right)}</b></span></div>` : ""}
      ${r.fixed ? sayRow("التصحيح كامل:", r.fixed) : ""}${alt}</div>`;
  }
  function busy(btn, on){ btn.disabled = on; btn.classList.toggle("loading", on); if (on) btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>بيصحّح…</span>`; }

  boot();
})();
