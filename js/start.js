// ===== onboarding: welcome → interests → adaptive placement test → result → first exercise =====
// ?step=interests  only change interests (from the profile), then back to the profile
// ?step=test       retake the placement test (from the profile)
// Sign-in is offered, never required.
(function(){
  const main = document.getElementById("main");
  document.body.classList.add("focus");
  const qs = new URLSearchParams(location.search), only = qs.get("step");
  const prof = ()=>S.profile = S.profile || {interests: [], level: null, onb: 0, at: Date.now()};
  const setProf = o=>{ Object.assign(prof(), o, {at: Date.now()}); saveS(); };
  let view = "";

  // signing in on the welcome screen with an account that already finished onboarding → straight home
  document.addEventListener("progress-synced", ()=>{ if (!only && S.profile && S.profile.onb && view !== "result") location.replace("index.html"); });
  document.addEventListener("cloud-change", ()=>{ if (view === "welcome") welcome(); if (view === "result") drawSignIn(); });

  // focus bar: exit/back on top, progress for the test
  const bar = document.createElement("header"); bar.id = "focusbar"; bar.className = "focusbar";
  document.body.prepend(bar);
  function top(back, progress){
    bar.innerHTML = `<div class="in">${back ? `<button class="icon-btn" id="back" aria-label="${back.label}">${ic(back.icon || "chevron-right")}</button>` : `<span class="icon-btn" aria-hidden="true"></span>`}
      ${progress != null ? `<div class="bar"><div style="width:${progress}%"></div></div>` : `<div class="onb-dots" aria-hidden="true">${[0,1,2].map(i=>`<i class="${i <= dotAt ? "on" : ""}"></i>`).join("")}</div>`}
      <span class="icon-btn" aria-hidden="true"></span></div>`;
    if (back) bar.querySelector("#back").onclick = back.go;
    syncHeader();
  }
  let dotAt = 0;
  function screen(html){ main.innerHTML = `<section class="onb step active">${html}</section>`; scrollTo({top:0, behavior:"instant"}); }

  // ---------- 1) welcome ----------
  function welcome(){
    view = "welcome"; dotAt = 0; top(null);
    const C = CL();
    screen(`<div class="onb-hero"><span class="logo xl"><img src="icons/fv-192.png" alt=""></span>
        <h1>أهلًا بيك في <bdi>FluentVibes</bdi></h1>
        <p class="muted">إنجليزي من الحاجات اللي بتحبها: حكايات، وبيزنس، وراب، وتكنولوجيا. تمرين صغير كل يوم، ومن غير ملل.</p>
        <ul class="onb-list"><li>${ic("sparkles")}<span>تختار المواضيع اللي تهمّك</span></li><li>${ic("gauge")}<span>اختبار صغير يعرف مستواك</span></li><li>${ic("target")}<span>وبعدها تمرين ورا تمرين على قدّك</span></li></ul></div>
      <div class="onb-cta"><button class="primary wide big" id="go"><span>يلا نبدأ</span>${ic("chevron-left")}</button>
        ${C.enabled && !C.user ? `<button class="txt center-txt" id="in">${ic("cloud")}<span>عندي حساب، هسجّل دخول</span></button>` : ""}
        ${C.user ? `<p class="hint center">مسجّل باسم <bdi>${esc(C.user.displayName || C.user.email || "")}</bdi></p>` : ""}</div>`);
    main.querySelector("#go").onclick = interestsView;
    const i = main.querySelector("#in"); if (i) i.onclick = ()=>C.signIn();
  }

  // ---------- 2) interests ----------
  function interestsView(){
    view = "interests"; dotAt = 1;
    top(only ? {label:"رجوع للبروفايل", icon:"x", go:()=>location.href = "profile.html"} : {label:"رجوع", go:welcome});
    const sel = new Set((S.profile && S.profile.interests) || []);
    screen(`<h1>بتحب إيه؟</h1><p class="muted">اختار موضوع أو أكتر. الدروس هتيجي منهم، وتقدر تغيّرهم بعدين من البروفايل.</p>
      <div class="picks" role="group" aria-label="المواضيع">${TRACKS.map(t=>`<button class="pick ${sel.has(t.id) ? "on" : ""}" data-t="${t.id}" aria-pressed="${sel.has(t.id)}">
        ${trackIcon(t, true)}<span class="grow"><b>${arT(t.name)}${adultBadge(t)}</b><span class="hint">${rich(t.desc)}</span></span><span class="pick-check">${ic("check")}</span></button>`).join("")}</div>
      <div class="onb-cta sticky"><button class="primary wide big" id="go"></button></div>`);
    const go = main.querySelector("#go");
    const upd = ()=>{ go.disabled = !sel.size; go.innerHTML = sel.size ? `<span>${only ? "احفظ" : "كمّل"}</span>${ic("chevron-left")}` : `<span>اختار موضوع واحد على الأقل</span>`; };
    main.querySelectorAll(".pick").forEach(b=>b.onclick = ()=>{ const id = b.dataset.t;
      sel.has(id) ? sel.delete(id) : sel.add(id); b.classList.toggle("on", sel.has(id)); b.setAttribute("aria-pressed", sel.has(id)); upd(); });
    upd();
    go.onclick = ()=>{ const ints = TRACKS.map(t=>t.id).filter(id=>sel.has(id)); setProf({interests: ints});
      if (only === "interests"){ toast("اتحفظت اهتماماتك", "ok"); setTimeout(()=>location.href = "profile.html", 500); } else testIntro(); };
  }

  // ---------- 3) placement test ----------
  function testIntro(){
    view = "intro"; dotAt = 2;
    top(only === "test" ? {label:"رجوع للبروفايل", icon:"x", go:()=>location.href = "profile.html"} : {label:"رجوع", go:interestsView});
    screen(`<div class="onb-hero"><div class="badge-ic">${ic("gauge")}</div><h1>نعرف مستواك في 3 دقايق</h1>
        <p class="muted">حوالي 12 سؤال صغيّر: قواعد، وكلمات، وقراية، وسماع. الأسئلة بتصعب وبتسهل على حسب إجاباتك، فماتقلقش لو حاجة طلعت صعبة.</p></div>
      <div class="onb-cta"><button class="primary wide big" id="go"><span>ابدأ الاختبار</span>${ic("chevron-left")}</button>
        <button class="txt center-txt" id="skip">أنا لسه مبتدئ، ابدأ من الأول</button></div>`);
    main.querySelector("#go").onclick = test;
    main.querySelector("#skip").onclick = ()=>finish("A1", null);
  }

  // Adaptive algorithm exactly as documented at the top of data/placement.js.
  function test(){
    view = "test";
    const MIN = 12, MAX = 15, TOP = "B2", BOTTOM = "A1", LV = ["A1","A2","B1","B2"];
    const bank = PLACEMENT.filter(it=>it.skill !== "listening" || canSpeak());          // rule 5
    const used = new Set(), log = [];                                                    // log: {level, right}
    const moves = [];                                                                    // [from, to]
    let level = "A2", run = 0, lastSkill = "";                                          // rule 1: start at A2
    prefetchSpeech(bank.filter(i=>i.say && (i.level === "A2" || i.level === "B1")).map(i=>i.say).slice(0, 4));
    next();

    function pick(){
      const pool = bank.filter(it=>!used.has(it.id) && it.level === level);
      if (!pool.length) return null;
      const other = pool.filter(it=>it.skill !== lastSkill);                              // prefer a different skill
      const from = other.length ? other : pool;
      return from[Math.floor(Math.random() * from.length)];
    }
    function stable(){
      // bounced between the same two levels twice (a move that reverses the previous one, twice for one pair)
      const bounces = {};
      for (let k = 1; k < moves.length; k++){ const [a,b] = moves[k-1], [c,d] = moves[k];
        if (a === d && b === c){ const key = [a,b].sort().join(); bounces[key] = (bounces[key]||0) + 1; if (bounces[key] >= 2) return true; } }
      // 3 items at the top/bottom level with the same result
      for (const edge of [TOP, BOTTOM]){
        const at = log.filter(x=>x.level === edge);
        if (at.length >= 3 && at.slice(-3).every(x=>x.right === at[at.length-1].right) && (edge === TOP ? at[at.length-1].right : !at[at.length-1].right)) return true;
      }
      return false;
    }
    function done(){ return log.length >= MAX || (log.length >= MIN && run === 0) || stable(); }
    function result(){
      // rule 4: highest level with >= 2 answers and >= 70% right; none → A1
      let best = "A1";
      LV.forEach(lv=>{ const at = log.filter(x=>x.level === lv); if (at.length >= 2 && at.filter(x=>x.right).length / at.length >= .7) best = lv; });
      return best;
    }
    function next(){
      if (done()) return finish(result(), log);
      let it = pick();
      if (!it){ // this level ran out of items: try the neighbours, else stop
        const alt = LV.filter(l=>bank.some(x=>!used.has(x.id) && x.level === l)).sort((a,b)=>Math.abs(LV.indexOf(a)-LV.indexOf(level)) - Math.abs(LV.indexOf(b)-LV.indexOf(level)))[0];
        if (!alt) return finish(result(), log);
        level = alt; it = pick();
      }
      used.add(it.id); lastSkill = it.skill;
      ask(it);
    }
    function ask(it){
      top({label:"اخرج من الاختبار", icon:"x", go:testIntro}, log.length / MIN * 100 > 100 ? 96 : log.length / MIN * 100);
      const opts = shuffle(it.options.map((o,k)=>({o, ok: k === it.answer})));
      const listen = it.skill === "listening";
      screen(`<div class="qtype">${ic(listen ? "ear" : it.skill === "reading" ? "book-open" : it.skill === "vocab" ? "languages" : "puzzle")}<span>${arT(it.prompt.ar)}</span>
          <span class="hint">سؤال <bdi>${log.length + 1}</bdi></span></div>
        ${it.text ? `<div class="card en passage">${esc(it.text)}</div>` : ""}
        ${listen ? `<div class="act-row"><button class="secondary" data-say>${ic("volume-2")}<span>اسمع</span></button><button class="speed" data-slow title="اسمع أبطأ">${ic("snail")}<span>أبطأ</span></button></div>` : ""}
        <div class="en q strong">${esc(it.prompt.en).replace(/_{2,}/, '<span class="gap">?</span>')}</div>
        <div class="opts">${opts.map((x,k)=>`<button class="opt" data-k="${k}">${esc(x.o)}</button>`).join("")}</div>
        <div class="fbwrap" id="fbw"></div>
        <div class="onb-cta sticky"><button class="primary wide big" id="go" disabled><span>اختار إجابة</span></button></div>`);
      if (listen){ const s = main.querySelector("[data-say]"), sl = main.querySelector("[data-slow]");
        s.onclick = ()=>speak(it.say, .92); sl.onclick = ()=>speak(it.say, .7); setTimeout(()=>speak(it.say, .92), 300); }
      const go = main.querySelector("#go");
      main.querySelectorAll(".opt").forEach(b=>b.onclick = ()=>{
        if (main.querySelector(".opts").dataset.done) return;
        main.querySelector(".opts").dataset.done = 1;
        const x = opts[+b.dataset.k], right = x.ok;
        main.querySelectorAll(".opt").forEach((o,k)=>{ if (opts[k].ok) o.classList.add("right"); o.disabled = true; });
        if (!right){ b.classList.add("wrongpick"); sfx("bad");
          mistake("P:" + it.id, {t:"mcq", ar: it.prompt.ar, q: it.prompt.en, text: it.text || "", say: it.say || "", listen: listen ? 1 : 0, opts: it.options.slice(), a: it.options[it.answer], why: it.explain, src: "اختبار المستوى"}); }
        else sfx("ok");
        // adaptive step (rule 2)
        log.push({level, right});
        run = right ? (run > 0 ? run + 1 : 1) : (run < 0 ? run - 1 : -1);
        const i = LV.indexOf(level);
        if (run >= 2 && i < LV.length - 1){ moves.push([level, LV[i+1]]); level = LV[i+1]; run = 0; }
        else if (run <= -2 && i > 0){ moves.push([level, LV[i-1]]); level = LV[i-1]; run = 0; }
        const fb = reveal(main.querySelector("#fbw"), `<div class="dfb ${right ? "ok" : "bad"}"><div class="dfb-h">${ic(right ? "circle-check" : "circle-x")}<b>${right ? "صح" : "مش دي"}</b></div>
          ${it.say ? `<button class="en say-line">${ic("volume-2")}<span>${esc(it.say)}</span></button>` : ""}<div class="hint">${rich(it.explain)}</div></div>`);
        const sl = fb.querySelector(".say-line"); if (sl) sl.onclick = ()=>speak(it.say);
        go.disabled = false; go.innerHTML = `<span>كمّل</span>${ic("chevron-left")}`; go.onclick = next;
      });
    }
  }

  // ---------- 4) result ----------
  const LINES = {
    A1: "هنبدأ من الأساس خطوة خطوة، وهتتفاجئ بنفسك قد إيه هتتحسن بسرعة.",
    A2: "أساسك موجود. هنبني عليه جمل أطول وكلام أكتر، وهتحس بالفرق قريب.",
    B1: "مستواك كويس فعلًا. هنشتغل على اللي بيخلّي كلامك طبيعي وواثق.",
    B2: "مستواك عالي. هندخل في التفاصيل اللي بتفرّق المتكلم الشاطر عن الممتاز.",
  };
  function finish(level, log){
    view = "result"; dotAt = 2;
    const right = log ? log.filter(x=>x.right).length : 0;
    setProf({level, onb: 1, tested: log ? localDate() : (S.profile && S.profile.tested) || null});
    if (S.cur && only === "test") S.cur = null;   // a new level → a fresh starting point
    saveS();
    top(null);
    const nx = pathNext();
    sfx("win"); if (log) confetti();
    screen(`<div class="onb-hero result"><div class="badge-ic pop">${ic("graduation-cap")}</div>
        <div class="cele-k">${log ? "نتيجة الاختبار" : "تمام"}</div>
        <h1>مستواك <bdi class="lv-big">${level}</bdi></h1>
        <p class="muted">${LINES[level] || LINES.B1}</p>
        ${log ? `<p class="hint">جاوبت <bdi>${right}</bdi> صح من <bdi>${log.length}</bdi>. الغلطات راحت للمراجعة عشان نثبّتها.</p>` : ""}
        ${level !== startLevel() ? `<p class="hint">لسه مفيش دروس <bdi>${level}</bdi>، فهنبدأ بأسهل حاجة عندنا: <bdi>${startLevel()}</bdi>.</p>` : ""}</div>
      <div class="onb-cta"><a class="primary wide big" id="go" href="${pathHref(nx)}"><span>${nx ? "يلا أول تمرين" : "الرئيسية"}</span>${ic("chevron-left")}</a>
        <div id="signin"></div></div>`);
    drawSignIn();
  }
  function drawSignIn(){
    const box = document.getElementById("signin"); if (!box) return;
    const C = CL();
    const inner = reveal(box, C.enabled && !C.user ? `<div class="nudge">${ic("cloud")}<div>سجّل عشان تقدّمك يتحفظ على أي جهاز. <button class="txt" data-nudge="in">سجّل بحساب Google</button></div></div>` : "");
    const b = inner.querySelector('[data-nudge="in"]'); if (b) b.onclick = ()=>C.signIn();
  }

  if (only === "interests") interestsView();
  else if (only === "test") testIntro();
  else if (S.profile && S.profile.onb) location.replace("index.html");
  else if (S.profile && S.profile.interests && S.profile.interests.length) testIntro();
  else welcome();
})();
