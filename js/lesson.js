// ===== lesson engine (focus mode): builds steps from a lesson data object =====
// Layout: top = exit (✕) + step progress (tap a finished step to go back); bottom = the one primary action.
// Nothing that leaves or goes back sits at the bottom, where the palm rests while holding the phone.
(function(){
  const id = new URLSearchParams(location.search).get("id");
  const main = document.getElementById("main");
  document.body.classList.add("focus");
  const missing = ()=>{ main.innerHTML = `<div class="card empty-state fade-in"><div class="badge-ic">${ic("search")}</div><h2>الدرس ده مش موجود</h2>
    <p class="muted">يمكن اللينك قديم أو الدرس اتشال. مسارك مستنيك في الرئيسية.</p><a class="primary wide" href="index.html">${ic("house")}<span>ارجع للرئيسية</span></a></div>`; };
  if (lessonById(id)) return start(lessonById(id));
  // not built in → uploaded lesson from the server (js/content.js): may be Pro-only or a draft preview
  if (!id || typeof CONTENT === "undefined") return missing();
  main.innerHTML = `<div class="skel" style="height:22px;width:40%"></div><div class="skel" style="height:34px;width:75%"></div><div class="skel" style="height:220px"></div>`;
  // a track created on the server is not in data/tracks.js: load the catalog first, then decide the lesson is missing
  (trackOf(id) ? Promise.resolve() : CONTENT.load()).then(()=>trackOf(id) ? CONTENT.item(id) : {error: "not_found"}).then(async j=>{
    if (!j.data){ main.innerHTML = CONTENT.lockedHTML(j.error, "lesson"); CONTENT.wireLocked(main); return; }
    const d = j.data.drill;
    if (d && typeof GRAMMAR !== "undefined" && !GRAMMAR.some(u=>u.id === d)){ const g = await CONTENT.item(d); if (g.data) GRAMMAR.push(g.data); }
    main.innerHTML = ""; start(j.data);
  });

  // explicit (+18) track: the learner confirms once (saved in the profile, synced) before its first lesson
  function start(L){
    if (!isExplicit(trackOf(L.id)) || (S.profile && S.profile.adult)) return run(L);
    main.innerHTML = `<div class="card empty-state adult-gate fade-in"><div class="badge-ic">${ic("triangle-alert")}</div>
      <h2>تنبيه: ألفاظ صريحة <bdi>(+18)</bdi></h2>
      <p>المسار ده بيعلّمك إنجليزي الشارع والراب والإنترنت زي ما بيتقال بجد: شتايم، وألفاظ جنسية، وإهانات، وكلمات عنصرية بنشرحها عشان تفهمها لما تسمعها وتعرف إمتى ماتقولهاش.</p>
      <p class="muted">مفيش رقابة على الكلام هنا، لأن ده الهدف. لو سنّك أقل من 18 أو مش مرتاح للكلام ده، ارجع واختار مسار تاني.</p>
      <div class="sec-actions"><button class="primary wide" id="adult-ok"><span>أنا فوق 18، كمّل</span>${ic("chevron-left")}</button>
        <a class="secondary" href="index.html">${ic("house")}<span>رجوع</span></a></div></div>`;
    main.querySelector("#adult-ok").onclick = ()=>{
      S.profile = Object.assign({}, S.profile, {adult: 1, at: Date.now()}); saveS();
      main.innerHTML = ""; run(L);
    };
  }

  function run(L){
  const T = trackOf(L.id);
  document.title = `${L.ar} — FluentVibes`;
  let lessonXP = 0;
  const xp = (n, msg)=>{ lessonXP += n; addXP(n); sfx("ok"); toast(`${msg ? msg+" · " : ""}+${n}`, "xp"); };
  const wordMap = {}; (L.words||[]).forEach(w=>wordMap[w[0].toLowerCase()] = w);
  const glossMap = {}; (L.gloss||[]).forEach(g=>glossMap[g[0].toLowerCase()] = g);   // extra meanings: tappable, not practised
  // tolerant lookup: plural / past forms ("clues", "launched") still find the lesson word
  const lookup = k=>{
    if (wordMap[k]) return wordMap[k];
    if (glossMap[k]) return glossMap[k];
    const base = k.replace(/(ies)$/,"y").replace(/(es|s|ed|d)$/,"");
    return Object.values(wordMap).find(w=>{ const t = w[0].toLowerCase(); return t.startsWith(base) || t.startsWith(k) || k.startsWith(t.split(/[ (/]/)[0]); });
  };
  const sayBtn = (label = "اسمع")=>`<button class="icon-btn say-btn" aria-label="${label}">${ic("volume-2")}</button>`;
  const fbOk = t=>`${ic("circle-check")}<span>${t}</span>`, fbBad = t=>`${ic("circle-x")}<span>${t}</span>`;
  // never stuck (stage S): every step that needs an answer has a hint and «مش عارف، وريني الإجابة». The answer is
  // shown, saved as a mistake (it comes back in review), the card counts as done, and the bottom «كمّل» always works.
  const helpRow = (hint = true)=>`<div class="help-row">${hint ? `<button type="button" class="txt" data-help="hint">${ic("lightbulb")}<span>لمحة</span></button>` : ""}<button type="button" class="txt" data-help="show">${ic("eye")}<span>مش عارف، وريني الإجابة</span></button></div>`;
  const initials = en=>`بتبدأ كده:<bdi class="en help-en" dir="ltr">${esc(en.trim().split(/\s+/).map((w,k)=>k===0 ? w : w[0] + "…").join(" "))}</bdi>`;
  const revealBox = en=>`<div class="aibox neutral"><div class="aihead">${ic("eye")}<span>ولا يهمك، دي الإجابة. اسمعها وقولها بصوت عالي.</span></div>
    <div class="fixrow"><button class="say-line" data-say="${esc(en)}">${ic("volume-2")}<span class="en">${esc(en)}</span></button></div>
    <p class="ainote">اتحفظت في «سبتها لبعدين» في المراجعة، ترجعلها وقت ما تحب.</p></div>`;
  // «سبتها لبعدين»: a card left without an answer (skipped, «مش عارف», or «كمّل» pressed past it) is saved with skip:1
  // and comes back in review under its own heading. c._later runs once, when the learner moves on from the step.
  function later(c, key, payload, run){ c._later = ()=>{ c._later = null; if (!c.classList.contains("solved")) run ? run() : mistake(key, {...payload, skip:1}); }; }
  function wireHelp(c, {hint, reveal}){
    const row = c.querySelector(".help-row"); if (!row) return;
    const h = row.querySelector("[data-help=hint]");
    if (h) h.onclick = ()=>{ h.outerHTML = `<span class="help-hint">${ic("lightbulb")}<span>${hint()}</span></span>`; };
    row.querySelector("[data-help=show]").onclick = ()=>{ row.remove(); reveal(); };
  }
  const steps = [];
  // warm the natural-voice clips so taps play instantly: story first (it plays first), then the rest the lesson says
  prefetchSpeech([L.story && L.story.title, L.story && L.story.text, ...(L.note && L.note.ex || []), ...(L.words||[]).flatMap(w=>[w[0], w[2]]),
    ...(L.shadow||[]), ...(L.gaps||[]).map(g=>g[0].replace("___", g[1])), ...(L.order||[]).map(o=>typeof o === "string" ? o : Array.isArray(o) ? o[0] : o && o.en)].filter(Boolean));   // same list: scripts/warm-tts.mjs
  const head = `<div class="eyebrow">${trackIcon(T)}<span>${T.name}</span><span class="dot">·</span><span>${L.min||8} دقايق</span>${L.lvl?`<span class="lvbadge">${L.lvl}</span>`:""}</div><h1>${arT(L.ar)}</h1>`;

  // --- story ---
  if (L.story){
    const s = document.createElement("section");
    const paras = L.story.text.split(/\n\s*\n/).map(p=>"<p>"+esc(p).replace(/\[([^\]|]+)(?:\|([^\]]+))?\]/g,
      (m,disp,key)=>`<button class="w" data-k="${(key||disp).toLowerCase()}">${disp}</button>`)+"</p>").join("");
    s.innerHTML = `${head}<p class="muted">${prose(L.intro||"اسمع القصة الأول من غير ما تقرا، وبعدين اقراها.")}</p>
      <div class="audiobar"><button class="secondary play-btn" data-play>${ic("play","fill")}<span>اسمع القصة</span></button>
        <button class="speed" data-speed aria-pressed="false" title="قراءة أبطأ">${ic("snail")}<span>أبطأ</span></button></div>
      <p class="hint">${ic("hand")} دوس على أي كلمة <span class="w demo">ملوّنة</span> ومعناها هيطلع تحت.</p>
      <article class="card story en"><h3>${esc(L.story.title)}</h3>${paras}</article>`;
    const plain = L.story.text.replace(/\[([^\]|]+)(?:\|[^\]]+)?\]/g,"$1");
    const pb = s.querySelector("[data-play]"), sp = s.querySelector("[data-speed]");
    let slow = false, playing = false;
    const setP = v=>{ playing = v; pb.innerHTML = v ? `${ic("pause","fill")}<span>وقّف</span>` : `${ic("play","fill")}<span>اسمع القصة</span>`; pb.classList.toggle("on", v); };
    const read = ()=>speakQueue([L.story.title, plain], slow ? .75 : .92, ()=>setP(false));
    pb.onclick = ()=>{ if (playing){ stopSpeak(); setP(false); return; } read(); setP(true); };
    sp.onclick = ()=>{ slow = !slow; sp.classList.toggle("on", slow); sp.setAttribute("aria-pressed", slow);
      toast(slow ? "هيقرا أبطأ" : "السرعة العادية", "info"); if (playing){ stopSpeak(); read(); setP(true); } };
    s.querySelectorAll(".story .w").forEach(w=>w.onclick=()=>{
      const d = lookup(w.dataset.k);
      document.querySelectorAll(".w.on").forEach(x=>x.classList.remove("on")); w.classList.add("on");
      speak(w.textContent, .85);
      openSheet(d ? d[0] : w.textContent, d ? d[1] : "", d ? d[2] : "");
      // keep the tapped word visible above the sheet
      requestAnimationFrame(()=>{ const sh=document.getElementById("sheet").getBoundingClientRect(), r=w.getBoundingClientRect();
        const limit = innerHeight - (sh.height + (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--navh"))||70) + 20);
        if (r.bottom > limit) scrollBy({top: r.bottom - limit, behavior:"smooth"}); });
    });
    steps.push({el:s, name:"القصة"});
  }

  // --- clips: the real moment from the official video (played here, never written out) + our explanation ---
  if (L.clips && L.clips.length){
    const s = document.createElement("section");
    s.innerHTML = `<div class="eyebrow">${ic("play")}<span>من الأصل</span></div><h2>اسمع اللحظة الحقيقية</h2>
      <p class="muted">كل لقطة بتشتغل من الفيديو الرسمي عند الثانية المظبوطة. اسمعها مرة، اقرا الشرح، وبعدين اسمعها تاني وإنت فاهم.</p>
      ${L.clips.map((c,i)=>`<div class="card clip" data-i="${i}"><h3>${arT(c.title)}</h3>
        <div class="clip-frame"><button class="secondary clip-play" type="button">${ic("play","fill")}<span>شغّل اللقطة</span><span class="hint"><bdi>${Math.floor(c.start/60)}:${String(c.start%60).padStart(2,"0")}</bdi></span></button></div>
        <div class="clip-text">${prose(c.html)}</div>
        ${(c.terms||[]).length ? `<div class="terms">${c.terms.map(t=>`<button class="term" data-say="${esc(t[0])}">${ic("volume-2")}<span class="en">${esc(t[0])}</span><span class="muted">${esc(t[1])}</span></button>`).join("")}</div>` : ""}</div>`).join("")}`;
    s.querySelectorAll(".clip").forEach(el=>{ const c = L.clips[+el.dataset.i];
      el.querySelector(".clip-play").onclick = ()=>{ stopSpeak();
        el.querySelector(".clip-frame").innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.yt)}?start=${c.start}&end=${c.end}&autoplay=1&rel=0&playsinline=1&modestbranding=1" title="${esc(c.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe>`; };
      el.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>speak(b.dataset.say,.85)); });
    steps.push({el:s, name:"الأصل"});
  }

  // --- skill: what the story teaches beyond English (business sense, character analysis, persuasion…) ---
  if (L.skill){
    const s = document.createElement("section"), K = L.skill;
    s.innerHTML = `${steps.length?"":head}<div class="eyebrow">${ic("sparkles")}<span>مهارة الدرس</span><span class="dot">·</span><span>${esc(K.name)}</span></div><h2>${arT(K.title)}</h2>
      <div class="card skill">${prose(K.html)}</div>
      ${(K.terms||[]).length ? `<div class="card terms"><div class="hint">مصطلحات المهارة بالإنجليزي</div>${K.terms.map(t=>`<button class="term" data-say="${esc(t[0])}">${ic("volume-2")}<span class="en">${esc(t[0])}</span><span class="muted">${esc(t[1])}</span></button>`).join("")}</div>` : ""}`;
    s.querySelectorAll("[data-say]").forEach(e=>e.onclick=()=>speak(e.dataset.say,.85));
    steps.push({el:s, name:"المهارة"});
  }

  // --- grammar note ---
  if (L.note){
    const s = document.createElement("section");
    s.innerHTML = `${steps.length?"":head}<div class="eyebrow">الفكرة</div><h2>${arT(L.note.title)}</h2><div class="card note">${prose(L.note.html)}
      ${(L.note.ex||[]).map(e=>`<button class="ex say" data-say="${esc(e)}">${ic("volume-2")}<span class="en">${esc(e)}</span></button>`).join("")}</div>`;
    s.querySelectorAll("[data-say]").forEach(e=>e.onclick=()=>speak(e.dataset.say));
    steps.push({el:s, name:"الفكرة"});
  }

  // --- words ---
  if (L.words && L.words.length){
    const s = document.createElement("section");
    s.innerHTML = `<div class="eyebrow">كلمات الدرس</div><h2>اسمع وقول ورا الصوت</h2><p class="muted">دوس على السماعة، وقول الكلمة بصوت عالي.</p>
      <div class="wordlist">${L.words.map((w,i)=>`<div class="wcard" data-i="${i}"><div class="t">${esc(w[0])}</div>
        ${sayBtn("اسمع "+esc(w[0]))}<div>${esc(w[1])}</div>${w[2]?`<button class="ex">${esc(w[2])}</button>`:""}</div>`).join("")}</div>`;
    s.querySelectorAll(".wcard").forEach(c=>{ const w = L.words[+c.dataset.i];
      c.querySelector(".say-btn").onclick=()=>speak(w[0],.85);
      const ex = c.querySelector(".ex"); if (ex) ex.onclick=()=>speak(w[2]); });
    steps.push({el:s, name:"الكلمات"});

    // --- match: two columns side by side ---
    const m = document.createElement("section");
    const ws = shuffle(L.words).slice(0,6);   // 6 pairs fit one phone screen without scrolling
    m.innerHTML = `<div class="eyebrow">تمرين</div><h2>وصّل الكلمة بمعناها</h2><p class="hint">دوس على كلمة، وبعدين على معناها.</p>
      <div class="card match"><div class="col en" data-c="en"></div><div class="col" data-c="ar"></div></div>`;
    const cEn = m.querySelector('[data-c=en]'), cAr = m.querySelector('[data-c=ar]');
    let pe=null, pa=null, done=0;
    shuffle(ws).forEach(w=>{ const t=document.createElement("button"); t.className="tile"; t.textContent=w[0]; t.dataset.k=w[0]; cEn.append(t);
      t.onclick=()=>{ cEn.querySelectorAll(".tile").forEach(x=>x.classList.remove("picked")); t.classList.add("picked"); pe=t; speak(w[0],.85); chk(); }; });
    shuffle(ws).forEach(w=>{ const t=document.createElement("button"); t.className="tile"; t.textContent=w[1]; t.dataset.k=w[0]; cAr.append(t);
      t.onclick=()=>{ cAr.querySelectorAll(".tile").forEach(x=>x.classList.remove("picked")); t.classList.add("picked"); pa=t; chk(); }; });
    function chk(){
      if(!pe||!pa) return;
      if (pe.dataset.k===pa.dataset.k){ [pe,pa].forEach(x=>{x.classList.remove("picked");x.classList.add("ok")}); done++;
        xp(5, done===ws.length ? "كلها صح" : ""); if (done===ws.length) pulseNext(); }
      else { const w = L.words.find(x=>x[0]===pe.dataset.k);
        if (w) mistake(`L:${L.id}:w:${w[0]}`, {t:"mcq", ar:"معناها إيه؟", q:w[0], say:w[0], opts:shuffle([w[1], ...shuffle(L.words.filter(x=>x!==w)).slice(0,3).map(x=>x[1])]), a:w[1], why:`<b>${esc(w[0])}</b> = ${esc(w[1])}`, src:L.ar});
        [pe,pa].forEach(x=>{x.classList.add("wrong"); setTimeout(()=>x.classList.remove("wrong","picked"),350)}); toast("جرّب تاني","bad"); }
      pe=pa=null;
    }
    steps.push({el:m, name:"توصيل"});
  }

  // --- gaps ---
  if (L.gaps && L.gaps.length){
    const s = document.createElement("section");
    s.innerHTML = `<div class="eyebrow">تمرين</div><h2>كمّل الجملة</h2><p class="muted">اختار الكلمة الصح. من أول مرة = 10 نقط.</p>`;
    const opts = [...new Set(L.gaps.map(g=>g[1]))];
    L.gaps.forEach((g,i)=>{
      const c = document.createElement("div"); c.className="card";
      c.innerHTML = `<div class="en q"><span class="qn">${i+1}</span>${esc(g[0]).replace("___",'<span class="gap">?</span>')}</div>
        <div class="bank">${shuffle(opts).map(o=>`<button class="chip">${esc(o)}</button>`).join("")}</div><div class="fb"></div>${helpRow(false)}`;
      let tries=0, solved=false;
      const gapMistake = skip=>mistake(`L:${L.id}:g:${i}`, {t:"mcq", ar:"كمّل الجملة", q:g[0], opts:shuffle([g[1], ...shuffle(opts.filter(o=>o!==g[1])).slice(0,3)]), a:g[1], say:g[0].replace("___",g[1]), why:gapWhy(L,i), src:L.ar, ...(skip ? {skip:1} : {})});
      later(c, `L:${L.id}:g:${i}`, null, ()=>gapMistake(1));
      wireHelp(c, {reveal: ()=>{
        if (solved) return; solved=true; c._later = null; gapMistake(1);
        c.querySelector(".gap").textContent=g[1]; c.querySelector(".bank").style.display="none";
        const fb=c.querySelector(".fb"); fb.className="fb"; fb.innerHTML=`${ic("eye")}<span>الإجابة: <span class="en">${esc(g[1])}</span>. هترجعلك في المراجعة.</span>`;
        c.classList.add("solved"); speak(g[0].replace("___",g[1])); addWhy(c, gapWhy(L,i)); goNext(c); checkAll(s, pulseNext);
      }});
      c.querySelectorAll(".chip").forEach(ch=>ch.onclick=()=>{
        if (solved) return; tries++; const fb=c.querySelector(".fb");
        if (ch.textContent===g[1]){ solved=true; c.querySelector(".gap").textContent=g[1]; c.querySelector(".bank").style.display="none";
          fb.className="fb ok"; fb.innerHTML=fbOk("صح"); xp(tries===1?10:3, tries===1?"من أول مرة":"");
          c.classList.add("solved"); c.querySelector(".help-row")?.remove(); speak(g[0].replace("___",g[1])); addWhy(c, gapWhy(L,i)); goNext(c); checkAll(s, pulseNext); }
        else { if (tries===1) gapMistake();
          fb.className="fb bad"; fb.innerHTML=fbBad("مش دي، فكّر في المعنى والزمن"); ch.classList.add("used"); sfx("bad"); }
      });
      s.append(c);
    });
    steps.push({el:s, name:"كمّل"});
  }

  // --- quiz ---
  if (L.quiz && L.quiz.length){
    const s = document.createElement("section");
    s.innerHTML = `<div class="eyebrow">اختبار</div><h2>اختار الصح</h2><p class="muted">بعد ما تجاوب هتشوف الشرح، حتى لو جاوبت صح.</p>`;
    L.quiz.forEach((q,i)=>{
      const c=document.createElement("div"); c.className="card";
      c.innerHTML = `${q[2]===-1?`<div class="qtype">${ic("circle-help")}<span>إنت تختار إيه؟</span><span class="hint">مافيش إجابة غلط</span></div>`:""}<div class="en q strong"><span class="qn">${i+1}</span>${esc(q[0])}</div><div class="opts">${q[1].map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join("")}</div><div class="fb"></div>`;
      let answered=false;
      if (q[2] !== -1) later(c, `L:${L.id}:q:${i}`, {t:"mcq", ar:"اختار الصح", q:q[0], opts:q[1].slice(), a:q[1][q[2]], why:q[3]||"", src:L.ar});
      c.querySelectorAll(".opt").forEach(o=>o.onclick=()=>{
        if (answered) return; answered=true; const k=+o.dataset.k, fb=c.querySelector(".fb");
        if (q[2] === -1){ o.classList.add("right"); fb.className="fb ok"; fb.innerHTML=fbOk("ده اختيارك"); xp(5); }
        else {
          c.querySelector(`.opt[data-k="${q[2]}"]`).classList.add("right");
          if (k===q[2]){ fb.className="fb ok"; fb.innerHTML=fbOk("صح"); xp(10); }
          else { mistake(`L:${L.id}:q:${i}`, {t:"mcq", ar:"اختار الصح", q:q[0], opts:q[1].slice(), a:q[1][q[2]], why:q[3]||"", src:L.ar});
            o.classList.add("wrongpick"); fb.className="fb bad"; fb.innerHTML=fbBad("الإجابة الصح متعلّم عليها بالأخضر"); sfx("bad"); }
        }
        c.classList.add("solved");
        addWhy(c, q[3]);
        checkAll(s, pulseNext);
      });
      s.append(c);
    });
    steps.push({el:s, name:"اختبار"});
  }

  // --- grammar gym round inside the lesson (repetition = the rule sticks) ---
  const GU = (typeof GRAMMAR !== "undefined") && GRAMMAR.find(u=>u.id === (L.drill || GRAM_FOR[L.id]));
  if (GU){
    const s = document.createElement("section");
    s.innerHTML = `<div class="eyebrow">قاعدة الدرس</div><h2>${arT(GU.ar)}</h2><details class="rule"><summary>${ic("book-open")}<span>شرح القاعدة</span>${ic("chevron-down","chev")}</summary><div>${prose(GU.rule)}</div></details>
      <p class="muted">8 أسئلة بأشكال مختلفة. الغلط بيرجعلك تاني لحد ما يثبت.</p><div data-host></div>`;
    const host = s.querySelector("[data-host]");
    const pool = GU.items.map((_,i)=>({u:GU, i}));
    let started = false;
    const round = ()=>drillRound(host, pool, {n:8, again: round, onEnd: r=>{ host.classList.add("solved"); if (r.auto) pulseNext(); else show(cur+1); }});
    steps.push({el:s, name:"قواعد", onShow(){ if (!started){ started = true; round(); } }});
  }

  // --- word order (checks itself when the last word is placed) ---
  if (L.order && L.order.length){
    const s = document.createElement("section");
    s.innerHTML = `<div class="eyebrow">تمرين</div><h2>رتّب الجملة</h2><p class="muted">اقرا الجملة بالعربي، وبعدين دوس على الكلمات الإنجليزي بالترتيب الصح. هنصحّح لما تخلص، ولو عايز تشيل كلمة دوس عليها فوق.</p>`;
    L.order.forEach((item,i)=>{
      // item: ["English sentence", "الترجمة بالعربي"] (also {en, ar}); a plain string still works (no Arabic shown)
      const [sent, ar] = typeof item === "string" ? [item, ""] : Array.isArray(item) ? item : [item.en, item.ar];
      const words = sent.split(" ");
      const c=document.createElement("div"); c.className="card has-reset";
      c.innerHTML = `${ar ? `<div class="q ar-q" style="padding-inline-end:48px">${arT(ar)}</div>` : `<div class="hint">جملة ${i+1}</div>`}<button class="icon-btn sm reset-ic" data-a="reset" aria-label="من الأول" title="من الأول">${ic("rotate-ccw")}</button><div class="built"></div><div class="bank"></div><div class="fb"></div>${helpRow()}`;
      const built=c.querySelector(".built"), bank=c.querySelector(".bank"), fb=c.querySelector(".fb");
      let tries=0, solved=false;
      later(c, `L:${L.id}:o:${i}`, {t:"order", en:sent, ar:ar||"", why:item.why||"", src:L.ar});
      wireHelp(c, {hint: ()=>initials(sent), reveal: ()=>{
        if (solved) return; solved=true; c._later = null; mistake(`L:${L.id}:o:${i}`, {t:"order", en:sent, ar:ar||"", why:item.why||"", src:L.ar, skip:1});
        built.innerHTML = words.map(w=>`<button class="chip">${esc(w)}</button>`).join(""); bank.style.display="none"; c.querySelector(".reset-ic").remove();
        fb.className="fb"; fb.innerHTML=`${ic("eye")}<span>دي الإجابة. هترجعلك في المراجعة.</span>`; speak(sent); addWhy(c, item.why);
        c.classList.add("solved"); goNext(c); checkAll(s, pulseNext);
      }});
      function fill(){ built.innerHTML=""; bank.innerHTML="";
        shuffle(words.map((w,k)=>[w,k])).forEach(([w])=>{ const ch=document.createElement("button"); ch.className="chip"; ch.textContent=w; bank.append(ch);
          ch.onclick=()=>{ if(solved) return; reserveBuilt(built, words); const b=document.createElement("button"); b.className="chip"; b.textContent=w; built.append(b); ch.classList.add("used");
            b.onclick=()=>{ if(solved) return; b.remove(); ch.classList.remove("used"); fb.innerHTML=""; fb.className="fb"; };
            if (built.children.length===words.length) check(); }; }); holdBuilt(built, words); }
      fill();
      c.querySelector('[data-a=reset]').onclick=()=>{ if(!solved){ fill(); fb.innerHTML=""; fb.className="fb"; } };
      function check(){
        if (solved) return; tries++;
        const got=[...built.children].map(x=>x.textContent).join(" ");
        if (got===sent){ solved=true; fb.className="fb ok"; fb.innerHTML=fbOk("ممتاز"); xp(tries===1?15:5); speak(sent); addWhy(c, item.why);
          c.classList.add("solved"); bank.style.display="none"; c.querySelector(".reset-ic").remove(); c.querySelector(".help-row")?.remove(); goNext(c); checkAll(s, pulseNext); }
        else { if (tries===1) mistake(`L:${L.id}:o:${i}`, {t:"order", en:sent, ar:ar||"", why:item.why||"", src:L.ar});
          fb.className="fb bad"; fb.innerHTML = fbBad(tries>=2 ? "الصح: <span class=\"en\">"+esc(sent)+"</span>" : "قريب. دوس على الكلمة اللي في غير مكانها تشيلها"); if (tries>=2) addWhy(c, item.why); sfx("bad"); }
      }
      s.append(c);
    });
    steps.push({el:s, name:"رتّب"});
  }

  // --- translate: Arabic → English typed by the learner, checked by AI (/api/check); any correct wording counts ---
  if (L.translate && L.translate.length){
    const s = document.createElement("section");
    s.innerHTML = `<div class="eyebrow">${ic("languages")}<span>ترجمة</span></div><h2>ترجم للإنجليزي</h2><p class="muted">اكتب الجملة بالإنجليزي بطريقتك أو قولها بالمايك، وبعدين قارنها بالترجمة الأصلية. أي ترجمة توصّل نفس المعنى صح. مش عارف؟ دوس «لمحة» أو «وريني الإجابة»، وتقدر تدوس «كمّل» تحت في أي وقت.</p>`;
    L.translate.forEach((t,i)=>{
      const c = document.createElement("div"); c.className = "card";
      c.innerHTML = `<div class="q ar-q">${arT(t.ar)}</div>
        <textarea class="en short" rows="2" dir="ltr" placeholder="اكتب الترجمة هنا…" aria-label="ترجمتك" autocapitalize="sentences" spellcheck="false"></textarea>
        <div class="act-row"><button class="secondary" data-check>${ic(AI_ON ? "wand-sparkles" : "languages")}<span>${AI_ON ? "صحّح" : "قارن بالأصلية"}</span></button><button class="mini-btn mic" aria-label="اتكلم">${ic("mic")}</button></div>
        <div class="hint" data-n></div><div class="aifb" aria-live="polite"></div>${helpRow()}`;
      const ta = c.querySelector("textarea"), btn = c.querySelector("[data-check]"), out = c.querySelector(".aifb");
      micButton({btn:c.querySelector(".mic"), note:c.querySelector("[data-n]"), target:ta});
      let tries = 0, scored = false;
      later(c, `L:${L.id}:t:${i}`, {t:"order", en:t.en, ar:t.ar, why:t.why||"", src:L.ar});
      wireHelp(c, {hint: ()=>initials(t.en), reveal: ()=>{
        if (ACTIVE_MIC && ACTIVE_MIC.stop) ACTIVE_MIC.stop();
        scored = true; c._later = null; mistake(`L:${L.id}:t:${i}`, {t:"order", en:t.en, ar:t.ar, why:t.why||"", src:L.ar, skip:1});
        out.innerHTML = revealBox(t.en); wireSay(out); speak(t.en, .9); addWhy(c, t.why);
        c.classList.add("solved"); btn.innerHTML = `${ic("wand-sparkles")}<span>صحّح إجابتي برضه</span>`;
        goNext(c); checkAll(s, pulseNext);
      }});
      btn.onclick = async ()=>{
        const answer = ta.value.trim();
        if (answer.split(/\s+/).length < 2){ toast("اكتب الجملة كلها الأول", "info"); ta.focus(); return; }
        tries++; busy(btn, true);
        let r = await aiCheck({mode:"translate", ar:t.ar, ref:t.en, answer, lvl:L.lvl||L.level});
        if (!r.status && r.error !== "not_english"){ const lc = localCheck(answer, t.en); r = lc.status ? lc : {...r, ...lc}; }
        busy(btn, false);
        out.innerHTML = aiFeedback(r, {ref:t.en, answer});
        wireSay(out); addWhy(c, t.why);
        const st = r && r.status;
        const near = r && r.local ? r.local.score : null;      // no AI: how close to the lesson's translation
        if (!scored){ scored = true; xp(st==="correct" ? (tries===1?15:8) : st==="close" ? 8 : near != null ? (near >= 85 ? 12 : 6) : 4, st==="correct" ? "ترجمة مظبوطة" : ""); }
        if (((st && st!=="correct") || (near != null && near < 60)) && tries===1) mistake(`L:${L.id}:t:${i}`, {t:"order", en:t.en, ar:t.ar, why:t.why||"", src:L.ar});
        if (st==="correct") sfx("ok"); else if (st) sfx("bad");
        c.classList.add("solved"); btn.innerHTML = `${ic("rotate-ccw")}<span>${AI_ON ? "صحّح تاني" : "قارن تاني"}</span>`;
        checkAll(s, pulseNext);
      };
      s.append(c);
    });
    steps.push({el:s, name:"ترجم"});
  }

  // --- shadowing (speaking) ---
  if (L.shadow && L.shadow.length){
    const s = document.createElement("section");
    s.innerHTML = `<div class="eyebrow">كلام</div><h2>قول ورايا</h2><p class="muted">اسمع، وبعدين دوس «قول» واتكلم. 70% أو أكتر = 15 نقطة.</p>`;
    L.shadow.forEach((sent,i)=>{
      const c=document.createElement("div"); c.className="card";
      c.innerHTML = `<div class="en q strong">${esc(sent)}</div>
        <div class="act-row"><button class="secondary mic">${ic("mic")}<span>قول</span></button><button class="mini-btn say-btn">${ic("volume-2")}<span>اسمع</span></button><button class="mini-btn" data-slow title="اسمع أبطأ">${ic("snail")}<span>أبطأ</span></button></div>
        <div class="hint en" data-heard></div><div class="diff en"></div><div class="fb"></div>
        <div class="help-row"><button type="button" class="txt" data-skip>${ic("chevrons-left")}<span>مش قادر أقولها دلوقتي، تخطّاها</span></button></div>`;
      later(c, `L:${L.id}:s:${i}`, {t:"say", en:sent, src:L.ar});
      c.querySelector("[data-skip]").onclick=()=>{ if (ACTIVE_MIC && ACTIVE_MIC.stop) ACTIVE_MIC.stop(); c.querySelector(".help-row").remove(); c.classList.add("solved");
        c._later = null; mistake(`L:${L.id}:s:${i}`, {t:"say", en:sent, src:L.ar, skip:1}); toast("اتحفظت في «سبتها لبعدين» في المراجعة", "info");
        let n=c.nextElementSibling; while (n && !n.classList.contains("card")) n=n.nextElementSibling; if (n) goNext(c); else pulseNext(); };
      c.querySelector(".say-btn").onclick=()=>speak(sent,.9);
      c.querySelector("[data-slow]").onclick=()=>speak(sent,.7);
      let best=0;
      micButton({btn:c.querySelector(".mic"), note:c.querySelector("[data-heard]"), continuous:false, onFinal:(said)=>{
        if (!said) return;
        const r = compareSpeech(sent, said), fb=c.querySelector(".fb");
        c.querySelector(".diff").innerHTML = r.html;
        fb.className = "fb " + (r.score>=70?"ok":"bad");
        fb.innerHTML = `<span class="score">${r.score}%</span><span>${r.score>=90?"ممتاز":r.score>=70?"كويس جدًا":"جرّب تاني. الكلمات الحمرا هي اللي ماتسمعتش صح"}</span>`;
        if (r.score>=70 && best<70){ xp(15); c.classList.add("solved"); c.querySelector(".help-row")?.remove(); goNext(c); } else if (r.score<70) sfx("bad");
        best=Math.max(best,r.score);
      }});
      s.append(c);
    });
    steps.push({el:s, name:"كلام"});
  }

  // --- mission: open writing/speaking task + AI feedback (/api/check) ---
  if (L.mission){
    const s = document.createElement("section");
    s.innerHTML = `<div class="eyebrow">${ic("target")}<span>المهمة</span></div><h2 class="en">${esc(L.mission[0])}</h2><div class="card">
      ${L.mission[1] ? `<p class="hint">${arT(L.mission[1])}</p>` : ""}<textarea class="en" dir="ltr" placeholder="اتكلم أو اكتب…" aria-label="إجابتك" autocapitalize="sentences"></textarea>
      <div class="act-row"><button class="secondary" data-check>${ic(AI_ON ? "wand-sparkles" : "check")}<span>${AI_ON ? "صحّحلي بالـ AI" : "خلّصت المهمة"}</span></button><button class="mini-btn mic" aria-label="اتكلم">${ic("mic")}<span>اتكلم</span></button></div>
      <div class="hint" data-n></div><div class="aifb" aria-live="polite"></div>
      <p class="hint small-note">إجابتك بتتحفظ لوحدها. المهمة اختيارية: لو مش عايز تكتب دلوقتي، دوس «خلّص الدرس» تحت.</p></div>`;
    const ta=s.querySelector("textarea"), btn=s.querySelector("[data-check]"), out=s.querySelector(".aifb");
    ta.value = S.missions[L.id] || "";
    ta.oninput=()=>{ S.missions[L.id]=ta.value; saveS(); };
    micButton({btn:s.querySelector(".mic"), note:s.querySelector("[data-n]"), target:ta});
    let scored = false;
    btn.onclick = async ()=>{
      const answer = ta.value.trim();
      if (answer.split(/\s+/).length < 5){ toast("اكتب جملتين على الأقل، وبعدين صحّح", "info"); ta.focus(); return; }
      if (!AI_ON){                 // no AI: real feedback we can compute — length and the lesson words used
        const low = " " + answer.toLowerCase().replace(/[^a-z' ]+/g, " ") + " ";
        const used = (L.words||[]).filter(w=>low.includes(" " + w[0].toLowerCase().split(/[ (/]/)[0])), left = (L.words||[]).filter(w=>!used.includes(w)).slice(0, 4);
        const n = answer.split(/\s+/).length;
        out.innerHTML = `<div class="aibox ok"><div class="aihead">${ic("circle-check")}<b>برافو، كتبت <bdi>${n}</bdi> كلمة بالإنجليزي</b></div>
          <p class="ainote">${used.length ? `استخدمت <bdi>${used.length}</bdi> من كلمات الدرس: <span class="en">${used.map(w=>esc(w[0])).join(", ")}</span>.` : "ماستخدمتش كلمات الدرس لسه."}
          ${left.length ? ` جرّب تدخّل كمان: <span class="en">${left.map(w=>esc(w[0])).join(", ")}</span>.` : ""}</p>
          <p class="ainote">اقرا اللي كتبته بصوت عالي مرتين، ده بيثبّت الكلام أكتر من أي تصحيح.</p></div>`;
        if (!scored){ scored = true; xp(used.length >= 2 ? 20 : 15, "المهمة"); }
        btn.innerHTML = `${ic("rotate-ccw")}<span>عدّلت؟ شوف تاني</span>`;
        setTimeout(()=>out.scrollIntoView({behavior:"smooth", block:"nearest"}), 80);
        return;
      }
      busy(btn, true);
      const r = await aiCheck({mode:"mission", q:L.mission[0], hint:L.mission[1]||"", answer, lvl:L.lvl||L.level});
      busy(btn, false);
      out.innerHTML = aiFeedback(r, {answer});
      wireSay(out);
      if (r && r.status && !scored){ scored = true; xp(r.status==="correct" ? 20 : r.status==="close" ? 15 : 5, "المهمة"); }
      btn.innerHTML = `${ic("rotate-ccw")}<span>عدّلت؟ صحّح تاني</span>`;
      setTimeout(()=>out.scrollIntoView({behavior:"smooth", block:"nearest"}), 80);
    };
    steps.push({el:s, name:"المهمة"});
  }

  // --- done ---
  const fin = document.createElement("section");
  steps.push({el:fin, name:"تم", onShow(){
    const first = !S.done[L.id], firstEver = !Object.keys(S.done).length;
    if (first){ xp(25, "بونص الدرس"); }
    sfx("win"); confetti();
    S.done[L.id] = {date:localDate(), xp:lessonXP};
    if (S.cur && S.cur.id === L.id) S.cur = null;
    (L.words||[]).forEach(srsAdd); saveS();
    // milestones: first lesson ever, a whole track, the learner's whole level
    if (firstEver) milestone("first", {ic:"party-popper", kicker:"أول درس", title:"أول درس خلص", line:"البداية دايمًا أصعب حتة، وإنت عدّيتها. الجاي أسهل وأحلى", big:1});
    if (typeof allLessons === "function"){
      const tl = allLessons().filter(l=>l.track === T.id);
      if (tl.length && tl.every(l=>S.done[l.id])) milestone("track-"+T.id, {ic:"medal", kicker:"خلصت مسار", title:T.name, line:"خلّصت كل دروس المسار ده. حاجة تفرّح بجد", big:1});
      const lp = levelProgress();
      if (lp.total && lp.done === lp.total) milestone("lv-"+lp.lv, {ic:"graduation-cap", kicker:"خلصت مستوى", title:"خلّصت مستوى " + lp.lv, line:"كده تقدر تطلع للمستوى اللي بعده. إحنا معاك", big:1});
    }
    const nx = typeof pathNext === "function" ? pathNext() : nextLesson();
    fin.innerHTML = `<div class="done center"><div class="badge-ic pop">${ic("trophy")}</div><h1>خلصت الدرس</h1>
      <p class="xp-line">${ic("star","fill t-reward")}<b>+${lessonXP}</b> نقطة</p>
      <p class="muted">الكلمات (${(L.words||[]).length}) اتضافت للمراجعة، وهتظهر لك تاني في الوقت المناسب عشان ماتنساهاش.</p>
      <div data-nb></div></div>`;
    const nb = fin.querySelector("[data-nb]"), drawNb = ()=>{ nb.innerHTML = signInNudgeHTML() || remindHTML(); /* guests: save progress first, then the reminder */ wireNudge(nb, drawNb); }; drawNb();
    document.addEventListener("cloud-change", drawNb);
    const next = document.getElementById("next");
    if (nx){ next.innerHTML = `<span>كمّل: ${arT(nx.title || nx.ar)}</span>${ic("chevron-left")}`; next.onclick = ()=>location.href = typeof pathHref === "function" ? pathHref(nx) : "lesson.html?id="+nx.id; }
    else { next.innerHTML = `<span>الرئيسية</span>${ic("house")}`; next.onclick = ()=>location.href = "index.html"; }
    setTimeout(()=>flushCelebrations(), 900);
  }});

  // --- helpers ---
  // error codes: offline | network | timeout | ai_quota | ai_down | not_english | … ; one quiet retry for a passing failure
  async function aiCheck(body){
    if (!AI_ON) return {error:"ai_off"};      // no AI for now: compared locally (common.js transCompareHTML)
    if (isExplicit(T)) body.style = "slang";        // slang lessons: street English counts as correct, no "fixing" it to formal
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
      if (res.error && res.error !== "offline" && res.error !== "not_english" && window.logErr) logErr("check_" + res.error, (body.mode || "check") + (attempt ? " after retry" : ""));
      return res;
    }
  }
  // no AI verdict: compare word by word with the lesson's own translation, so the learner still gets real feedback
  function localCheck(answer, ref){
    const c = compareSpeech(ref, answer);
    return c.score >= 100 ? {status:"correct", note:"إجابتك مطابقة للترجمة بالظبط.", src:"local"} : {local:c};
  }
  const AI_WHY = {offline:"إنت مش متصل بالنت دلوقتي، فالتصحيح بالـ AI مش متاح.",
    network:"الاتصال بالسيرفر اتقطع، فالتصحيح بالـ AI مالحقش يرد.", timeout:"التصحيح بالـ AI اتأخر جدًا في الرد.",
    ai_quota:"مصحّح الـ AI واقف مؤقتًا عندنا (المشكلة مش في النت عندك).", ai_down:"مصحّح الـ AI واقف مؤقتًا عندنا (المشكلة مش في النت عندك)."};
  // feedback box: verdict + short Arabic note + corrected English; offline/quota → show the reference instead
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
    const head = {correct:[ "circle-check", "صح", "ok"], close:["triangle-alert","قريب جدًا","close"], wrong:["circle-x","محتاجة تتظبط","bad"]}[r.status];
    const alt = ref && r.status!=="correct" ? sayRow("ترجمة تانية صح:", ref) : ref && r.status==="correct" && answer && answer.toLowerCase().replace(/[.!?]$/,"")!==ref.toLowerCase().replace(/[.!?]$/,"") ? sayRow("ممكن تقولها كمان:", ref) : "";
    return `<div class="aibox ${head[2]}"><div class="aihead">${ic(head[0])}<b>${head[1]}</b></div><p class="ainote">${arT(r.note)}</p>
      ${r.wrong && r.right ? `<div class="wr-pair" dir="ltr"><span class="wr-bad">${ic("x")}<s class="en">${esc(r.wrong)}</s></span><span class="wr-good">${ic("check")}<b class="en">${esc(r.right)}</b></span></div>` : ""}
      ${r.fixed ? sayRow("التصحيح كامل:", r.fixed) : ""}${alt}</div>`;
  }
  function wireSay(el){ el.querySelectorAll("[data-say]").forEach(b=>b.onclick=()=>speak(b.dataset.say,.9)); }
  function busy(btn, on){ btn.disabled = on; btn.classList.toggle("loading", on); if (on) btn.innerHTML = `<span class="spin" aria-hidden="true"></span><span>بيصحّح…</span>`; }
  function checkAll(section, cb){ if (![...section.querySelectorAll(".card")].some(c=>!c.classList.contains("solved"))) cb(); }
  function pulseNext(){ const n=document.getElementById("next"); n.classList.remove("pulse"); void n.offsetWidth; n.classList.add("pulse"); }

  // --- focus bar (top) + primary action (bottom) ---
  const bar = document.createElement("header"); bar.id = "focusbar"; bar.className = "focusbar";
  bar.innerHTML = `<div class="in"><a class="icon-btn" href="index.html" aria-label="اخرج من الدرس (تقدمك محفوظ)">${ic("x")}</a>
      <div class="segs" role="list" aria-label="خطوات الدرس">${steps.map((st,j)=>`<button class="seg-b" role="listitem" data-j="${j}" aria-label="${j+1}: ${st.name}"><i></i></button>`).join("")}</div>
      <span class="sname" id="sname"></span></div>`;
  document.body.prepend(bar);
  steps.forEach(st=>{ st.el.classList.add("step"); main.append(st.el); });
  const nav = document.createElement("div"); nav.className="navbar";
  nav.innerHTML = `<div class="in"><button class="primary" id="next"></button></div>`;
  document.body.append(nav);
  let cur=0, reached=0;
  const segs = [...bar.querySelectorAll(".seg-b")];
  segs.forEach(b=>b.onclick=()=>{ const j=+b.dataset.j; if (j<=reached && j!==cur) show(j); });
  function show(i){
    if (i < 0 || i >= steps.length) return;
    if (i > cur && steps[cur]) steps[cur].el.querySelectorAll(".card").forEach(c=>c._later && c._later());
    cur=i; reached=Math.max(reached,i);
    steps.forEach((st,j)=>st.el.classList.toggle("active",j===i));
    segs.forEach((b,j)=>{ b.classList.toggle("on",j<=reached); b.classList.toggle("cur",j===i); b.disabled = j>reached; });
    document.getElementById("sname").textContent = `${i+1}/${steps.length}`;
    const next = document.getElementById("next");
    next.innerHTML = `<span>${i===steps.length-2 ? "خلّص الدرس" : "كمّل"}</span>${ic("chevron-left")}`;
    next.onclick = ()=>show(cur+1);
    closeSheet(); stopSpeak(); if (ACTIVE_MIC && ACTIVE_MIC.stop) ACTIVE_MIC.stop();
    window.scrollTo({top:0, behavior:"instant"});
    if (steps[i].onShow) steps[i].onShow();
    // remember the step so a refresh, home "كمّل" or another device resumes exactly here; a finished lesson starts fresh
    if (i === steps.length-1) localStorage.removeItem(POS_KEY);
    else { localStorage.setItem(POS_KEY, i); if (ON_PATH){ S.cur = {k:"l", id:L.id, step:i, at:Date.now()}; saveS(); } }
    sessionStorage.removeItem(SCROLL_KEY);
    syncHeader();
  }
  const POS_KEY = "fluent_pos_" + L.id, SCROLL_KEY = "fluent_scroll_" + L.id;
  // part of the personal path? opened from it (home "كمّل", the path list, "next" after a lesson), already the path's
  // place, or simply the path's next lesson. Anything else (profile, topics, a shared link) must not move the path.
  const ON_PATH = new URLSearchParams(location.search).get("from") === "path" || (S.cur && S.cur.k === "l" && S.cur.id === L.id)
    || (!S.cur && typeof pathNext === "function" && (()=>{ try { const n = pathNext(); return !!(n && n.kind === "lesson" && n.id === L.id); } catch { return false; } })());
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const savedY = +sessionStorage.getItem(SCROLL_KEY) || 0;   // read before show() clears it
  const fromCur = S.cur && S.cur.k === "l" && S.cur.id === L.id ? +S.cur.step : null;
  const saved = Math.min((fromCur != null ? fromCur : +localStorage.getItem(POS_KEY)) || 0, steps.length-2);
  reached = Math.max(0, saved);
  show(Math.max(0, saved));
  if (savedY) setTimeout(()=>window.scrollTo({top:savedY, behavior:"instant"}), 0);
  const saveY = ()=>sessionStorage.setItem(SCROLL_KEY, Math.round(scrollY));
  let scrollT = null;
  addEventListener("scroll", ()=>{ clearTimeout(scrollT); scrollT = setTimeout(saveY, 200); }, {passive:true});
  addEventListener("pagehide", saveY);
  document.addEventListener("visibilitychange", ()=>{ if (document.hidden) saveY(); });
  }
})();
