// ===== lesson engine (mobile-first): builds steps from a lesson data object =====
(function(){
  const id = new URLSearchParams(location.search).get("id");
  const L = lessonById(id);
  const main = document.getElementById("main");
  renderTop();
  if (!L){ main.innerHTML = `<div class="card center"><h2>الدرس ده مش موجود</h2><a class="primary" href="index.html">ارجع للرئيسية</a></div>`; return; }
  const T = trackOf(L.id);
  document.documentElement.style.setProperty("--track", T.color);
  document.title = `${L.ar} — Fluent Gamal`;
  let lessonXP = 0;
  const xp = (n, msg)=>{ lessonXP += n; addXP(n); sfx("ok"); toast(`${msg ? msg+"  " : ""}+${n} ⭐`, "ok"); };
  const wordMap = {}; (L.words||[]).forEach(w=>wordMap[w[0].toLowerCase()] = w);
  // tolerant lookup: plural / past forms ("clues", "launched") still find the lesson word
  const lookup = k=>{
    if (wordMap[k]) return wordMap[k];
    const base = k.replace(/(ies)$/,"y").replace(/(es|s|ed|d)$/,"");
    return Object.values(wordMap).find(w=>{ const t = w[0].toLowerCase(); return t.startsWith(base) || t.startsWith(k) || k.startsWith(t.split(/[ (/]/)[0]); });
  };
  const steps = [];
  const head = `<div class="hint">${T.emoji} ${T.name} · ${L.min||8} دقايق${L.lvl?`<span class="lvbadge">${L.lvl}</span>`:""}</div><h1>${esc(L.ar)}</h1>`;

  // --- story ---
  if (L.story){
    const s = document.createElement("section");
    const paras = L.story.text.split(/\n\s*\n/).map(p=>"<p>"+esc(p).replace(/\[([^\]|]+)(?:\|([^\]]+))?\]/g,
      (m,disp,key)=>`<span class="w" data-k="${(key||disp).toLowerCase()}">${disp}</span>`)+"</p>").join("");
    s.innerHTML = `${head}<p class="muted">${L.intro||"اسمع القصة الأول من غير ما تقرا، وبعدين اقراها."}</p>
      <div class="audiobar"><div class="ctl"><button class="play" data-play>▶️ اسمع القصة</button><button class="btn speed" data-speed aria-pressed="false" title="أبطأ">🐢</button></div></div>
      <p class="hint">👆 دوس على أي كلمة <b style="color:var(--gold)">دهبي</b>، ومعناها هيطلع تحت على طول.</p>
      <div class="card story en"><h3>${esc(L.story.title)}</h3>${paras}</div>`;
    const plain = L.story.text.replace(/\[([^\]|]+)(?:\|[^\]]+)?\]/g,"$1");
    const pb = s.querySelector("[data-play]"), sp = s.querySelector("[data-speed]");
    let slow = false, playing = false;
    const setP = v=>{ playing = v; pb.textContent = v ? "⏸️ وقّف" : "▶️ اسمع القصة"; };
    pb.onclick = ()=>{ if (playing){ speechSynthesis.cancel(); setP(false); return; }
      speak(L.story.title+". "+plain, slow ? .75 : .92, ()=>setP(false)); setP(true); };
    sp.onclick = ()=>{ slow = !slow; sp.classList.toggle("on", slow); sp.setAttribute("aria-pressed", slow);
      toast(slow ? "🐢 هيقرا أبطأ" : "السرعة العادية"); if (playing){ speechSynthesis.cancel(); speak(L.story.title+". "+plain, slow ? .75 : .92, ()=>setP(false)); } };
    s.querySelectorAll(".w").forEach(w=>w.onclick=()=>{
      const d = lookup(w.dataset.k);
      document.querySelectorAll(".w.on").forEach(x=>x.classList.remove("on")); w.classList.add("on");
      speak(w.textContent, .85);
      openSheet(d ? d[0] : w.textContent, d ? d[1] : "", d ? d[2] : "");
      // keep the tapped word visible above the sheet
      requestAnimationFrame(()=>{ const sh=document.getElementById("sheet").getBoundingClientRect(), r=w.getBoundingClientRect();
        const limit = innerHeight - (sh.height + parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav")) + 20);
        if (r.bottom > limit) scrollBy({top: r.bottom - limit, behavior:"smooth"}); });
    });
    steps.push({el:s, name:"القصة"});
  }

  // --- grammar note ---
  if (L.note){
    const s = document.createElement("section");
    s.innerHTML = `${steps.length?"":head}<h2>💡 ${esc(L.note.title)}</h2><div class="card note">${L.note.html}
      ${(L.note.ex||[]).map(e=>`<div class="ex say">🔊 ${esc(e)}</div>`).join("")}</div>`;
    s.querySelectorAll(".say").forEach(e=>e.onclick=()=>speak(e.textContent.replace("🔊","")));
    steps.push({el:s, name:"الفكرة"});
  }

  // --- words ---
  if (L.words && L.words.length){
    const s = document.createElement("section");
    s.innerHTML = `<h2>📚 كلمات الدرس</h2><p class="muted">دوس 🔊 واسمع، وقول الكلمة بصوت عالي وراه.</p>
      <div class="wordlist">${L.words.map((w,i)=>`<div class="wcard" data-i="${i}"><div class="t">${esc(w[0])}</div>
        <button class="say-btn" aria-label="اسمع">🔊</button><div>${esc(w[1])}</div>${w[2]?`<div class="ex">${esc(w[2])}</div>`:""}</div>`).join("")}</div>`;
    s.querySelectorAll(".wcard").forEach(c=>{ const w = L.words[+c.dataset.i];
      c.querySelector(".say-btn").onclick=()=>speak(w[0],.85);
      const ex = c.querySelector(".ex"); if (ex) ex.onclick=()=>speak(w[2]); });
    steps.push({el:s, name:"الكلمات"});

    // --- match: two columns side by side ---
    const m = document.createElement("section");
    const ws = shuffle(L.words).slice(0,6);   // 6 pairs fit one phone screen without scrolling
    m.innerHTML = `<h2>🧩 وصّل الكلمة بمعناها</h2><p class="hint" style="margin:0">دوس على كلمة وبعدين على معناها.</p>
      <div class="card match"><div class="col en" data-c="en"></div><div class="col" data-c="ar"></div></div>`;
    const cEn = m.querySelector('[data-c=en]'), cAr = m.querySelector('[data-c=ar]');
    let pe=null, pa=null, done=0;
    shuffle(ws).forEach(w=>{ const t=document.createElement("div"); t.className="tile"; t.textContent=w[0]; t.dataset.k=w[0]; cEn.append(t);
      t.onclick=()=>{ cEn.querySelectorAll(".tile").forEach(x=>x.classList.remove("sel")); t.classList.add("sel"); pe=t; speak(w[0],.85); chk(); }; });
    shuffle(ws).forEach(w=>{ const t=document.createElement("div"); t.className="tile"; t.textContent=w[1]; t.dataset.k=w[0]; cAr.append(t);
      t.onclick=()=>{ cAr.querySelectorAll(".tile").forEach(x=>x.classList.remove("sel")); t.classList.add("sel"); pa=t; chk(); }; });
    function chk(){
      if(!pe||!pa) return;
      if (pe.dataset.k===pa.dataset.k){ [pe,pa].forEach(x=>{x.classList.remove("sel");x.classList.add("ok")}); done++;
        xp(5, done===ws.length ? "🔥 كلها صح!" : "✔️"); if (done===ws.length) pulseNext(); }
      else { [pe,pa].forEach(x=>{x.classList.add("wrong"); setTimeout(()=>x.classList.remove("wrong","sel"),350)}); toast("❌ جرّب تاني","bad"); }
      pe=pa=null;
    }
    steps.push({el:m, name:"توصيل"});
  }

  // --- gaps ---
  if (L.gaps && L.gaps.length){
    const s = document.createElement("section");
    s.innerHTML = `<h2>🪄 كمّل الجملة</h2><p class="muted">اختار الكلمة الصح. من أول مرة = 10 نقط.</p>`;
    const opts = [...new Set(L.gaps.map(g=>g[1]))];
    L.gaps.forEach((g,i)=>{
      const c = document.createElement("div"); c.className="card";
      c.innerHTML = `<div class="en q">${i+1}. ${esc(g[0]).replace("___",'<span class="gap">?</span>')}</div>
        <div class="bank">${shuffle(opts).map(o=>`<span class="chip">${esc(o)}</span>`).join("")}</div><div class="fb"></div>`;
      let tries=0, solved=false;
      c.querySelectorAll(".chip").forEach(ch=>ch.onclick=()=>{
        if (solved) return; tries++; const fb=c.querySelector(".fb");
        if (ch.textContent===g[1]){ solved=true; c.querySelector(".gap").textContent=g[1]; c.querySelector(".bank").style.display="none";
          fb.className="fb ok"; fb.textContent="✔️ صح"; xp(tries===1?10:3, tries===1?"من أول مرة!":"");
          c.classList.add("solved"); speak(g[0].replace("___",g[1])); goNext(c); checkAll(s, pulseNext); }
        else { fb.className="fb bad"; fb.textContent="❌ مش دي، فكّر في المعنى والزمن"; ch.classList.add("used"); }
      });
      s.append(c);
    });
    steps.push({el:s, name:"كمّل"});
  }

  // --- quiz ---
  if (L.quiz && L.quiz.length){
    const s = document.createElement("section");
    s.innerHTML = `<h2>🎯 اختار الصح</h2><p class="muted">بعد ما تجاوب هتشوف الشرح، حتى لو جاوبت صح.</p>`;
    L.quiz.forEach((q,i)=>{
      const c=document.createElement("div"); c.className="card";
      c.innerHTML = `${q[2]===-1?`<div class="qtype">🤔 إنت تختار إيه؟ <span class="hint">مافيش إجابة غلط</span></div>`:""}<div class="en q" style="font-weight:600">${i+1}. ${esc(q[0])}</div><div class="opts">${q[1].map((o,k)=>`<div class="opt" data-k="${k}">${esc(o)}</div>`).join("")}</div><div class="fb"></div>`;
      let answered=false;
      c.querySelectorAll(".opt").forEach(o=>o.onclick=()=>{
        if (answered) return; answered=true; const k=+o.dataset.k, fb=c.querySelector(".fb");
        if (q[2] === -1){ o.classList.add("right"); fb.className="fb ok"; fb.textContent="👍 ده اختيارك"; xp(5); }
        else c.querySelector(`.opt[data-k="${q[2]}"]`).classList.add("right");
        if (q[2] === -1){}
        else if (k===q[2]){ fb.className="fb ok"; fb.textContent="✔️ صح!"; xp(10); } else { o.classList.add("wrongpick"); fb.className="fb bad"; fb.textContent="❌ الإجابة الصح باللون الأخضر"; toast("❌ مش دي","bad"); }
        c.classList.add("solved");
        if (q[3]){ const w=document.createElement("div"); w.className="why"; w.innerHTML="💡 "+q[3]; c.append(w);
          setTimeout(()=>w.scrollIntoView({behavior:"smooth", block:"nearest"}), 100); }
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
    s.innerHTML = `<h2>🏋️ قاعدة الدرس: ${esc(GU.ar)}</h2><details class="rule"><summary><b>📖 الشرح في دقيقة</b> (دوس تفتحه)</summary>${GU.rule}</details>
      <p class="muted">8 أسئلة بأشكال مختلفة. الغلط بيرجعلك تاني لحد ما يثبت.</p><div class="card" data-host></div>`;
    const host = s.querySelector("[data-host]");
    const pool = GU.items.map((_,i)=>({u:GU, i}));
    let started = false;
    const round = ()=>drillRound(host, pool, {n:8, again: round, onEnd: r=>{ host.classList.add("solved"); if (r.auto) pulseNext(); else show(cur+1); }});
    steps.push({el:s, name:"قواعد", onShow(){ if (!started){ started = true; round(); } }});
  }

  // --- word order ---
  if (L.order && L.order.length){
    const s = document.createElement("section");
    s.innerHTML = `<h2>🧱 رتّب الجملة</h2><p class="muted">دوس على الكلمات بالترتيب، وهنصحّح لوحدنا لما تخلص. ولو عايز تشيل كلمة، دوس عليها فوق.</p>`;
    L.order.forEach((sent,i)=>{
      const words = sent.split(" ");
      const c=document.createElement("div"); c.className="card";
      c.classList.add("has-reset");
      c.innerHTML = `<div class="hint">جملة ${i+1}</div><button class="reset-ic" data-a="reset" aria-label="من الأول" title="من الأول">↺</button><div class="built"></div><div class="bank"></div><div class="fb"></div>`;
      const built=c.querySelector(".built"), bank=c.querySelector(".bank"), fb=c.querySelector(".fb");
      let tries=0, solved=false;
      function fill(){ built.innerHTML=""; bank.innerHTML="";
        shuffle(words.map((w,k)=>[w,k])).forEach(([w])=>{ const ch=document.createElement("span"); ch.className="chip"; ch.textContent=w; bank.append(ch);
          ch.onclick=()=>{ if(solved) return; const b=document.createElement("span"); b.className="chip"; b.textContent=w; built.append(b); ch.classList.add("used");
            b.onclick=()=>{ if(solved) return; b.remove(); ch.classList.remove("used"); fb.textContent=""; };
            if (built.children.length===words.length) check(); }; }); }
      fill();
      c.querySelector('[data-a=reset]').onclick=()=>{ if(!solved){ fill(); fb.textContent=""; } };
      function check(){
        if (solved) return; tries++;
        const got=[...built.children].map(x=>x.textContent).join(" ");
        if (got===sent){ solved=true; fb.className="fb ok"; fb.textContent="✔️ ممتاز!"; xp(tries===1?15:5); speak(sent);
          c.classList.add("solved"); bank.style.display="none"; c.querySelector(".reset-ic").remove(); goNext(c); checkAll(s, pulseNext); }
        else { fb.className="fb bad"; fb.textContent = tries>=2 ? "❌ الصح: "+sent+" — دوس على كلمة تشيلها" : "❌ قريب! دوس على الكلمة اللي في غير مكانها تشيلها"; sfx("bad"); }
      }
      s.append(c);
    });
    steps.push({el:s, name:"رتّب"});
  }

  // --- shadowing (speaking) ---
  if (L.shadow && L.shadow.length){
    const s = document.createElement("section");
    s.innerHTML = `<h2>🎤 قول ورايا</h2><p class="muted">اسمع، وبعدين دوس 🎤 وقول الجملة. 70% أو أكتر = 15 نقطة.</p>`;
    L.shadow.forEach((sent,i)=>{
      const c=document.createElement("div"); c.className="card";
      c.innerHTML = `<div class="en q" style="font-weight:600">${esc(sent)}</div>
        <div class="btn-row three" style="margin-top:10px"><button class="btn mic">🎤 قول</button><button class="play">🔊</button><button class="btn" data-slow>🐢</button></div>
        <div class="hint en" data-heard></div><div class="diff en" style="margin-top:6px"></div><div class="fb"></div>`;
      c.querySelector(".play").onclick=()=>speak(sent,.9);
      c.querySelector("[data-slow]").onclick=()=>speak(sent,.7);
      let best=0;
      micButton({btn:c.querySelector(".mic"), note:c.querySelector("[data-heard]"), continuous:false, onFinal:(said)=>{
        if (!said) return;
        const r = compareSpeech(sent, said), fb=c.querySelector(".fb");
        c.querySelector(".diff").innerHTML = r.html;
        fb.className = "fb " + (r.score>=70?"ok":"bad");
        fb.innerHTML = `<span class="score">${r.score}%</span> ` + (r.score>=90?"🔥 ممتاز!":r.score>=70?"👍 كويس جدًا":"جرّب تاني، والكلمات الحمرا هي اللي ماتسمعتش صح");
        if (r.score>=70 && best<70){ xp(15); goNext(c); } else if (r.score<70) toast(`${r.score}% — جرّب تاني`,"bad");
        best=Math.max(best,r.score);
      }});
      s.append(c);
    });
    steps.push({el:s, name:"كلام"});
  }

  // --- mission ---
  if (L.mission){
    const s = document.createElement("section");
    s.innerHTML = `<h2>🏁 المهمة</h2><div class="card"><div class="en q" style="font-weight:700">${esc(L.mission[0])}</div>
      <p class="hint">${esc(L.mission[1]||"")}</p><textarea class="en" placeholder="اتكلم 🎤 أو اكتب…"></textarea>
      <div class="btn-row" style="margin-top:10px"><button class="btn mic">🎤 اتكلم</button><button class="btn" data-copy>📋 انسخ</button></div>
      <div class="hint" data-n style="margin-top:6px"></div>
      <p class="hint">إجابتك بتتحفظ لوحدها. لو عايز تصحيح: انسخها وابعتها لـ ChatGPT أو Claude. (التصحيح جوه المنصة جاي قريب)</p></div>`;
    const ta=s.querySelector("textarea");
    ta.value = S.missions[L.id] || "";
    ta.oninput=()=>{ S.missions[L.id]=ta.value; saveS(); };
    micButton({btn:s.querySelector(".mic"), note:s.querySelector("[data-n]"), target:ta});
    s.querySelector("[data-copy]").onclick=(e)=>{
      navigator.clipboard.writeText(`صحّح المهمة دي (${L.id} — ${L.ar}):\nQ: ${L.mission[0]}\nA: ${ta.value}`);
      e.target.textContent="✅ اتنسخت"; toast("✅ اتنسخت");
    };
    steps.push({el:s, name:"المهمة"});
  }

  // --- done ---
  const fin = document.createElement("section");
  steps.push({el:fin, name:"تم", onShow(){
    const first = !S.done[L.id];
    if (first){ xp(25, "🏆 بونص"); }
    sfx("win"); confetti();
    S.done[L.id] = {date:localDate(), xp:lessonXP};
    (L.words||[]).forEach(srsAdd); saveS();
    const nx = nextLesson();
    fin.innerHTML = `<div class="card center"><div class="big">🏆</div><h1>خلصت الدرس!</h1>
      <p>جمعت <b style="color:var(--gold)">${lessonXP}</b> نقطة</p>
      <p class="muted">الكلمات (${(L.words||[]).length}) اتضافت للمراجعة، وهتظهر لك تاني في الوقت المناسب عشان ماتنساهاش.</p>
      ${nx?`<a class="primary" style="width:100%" href="lesson.html?id=${nx.id}">الدرس الجاي: ${esc(nx.ar)} ←</a>`:`<a class="primary" style="width:100%" href="index.html">🏠 الرئيسية</a>`}
      <div class="after-links">${GU?`<a href="grammar.html?u=${GU.id}">🏋️ جولة على «${esc(GU.ar)}»</a>`:""}<a href="review.html">🔁 مراجعة</a>${nx?`<a href="index.html">🏠 الرئيسية</a>`:""}</div>
      <div data-nb></div></div>`;
    const nb = fin.querySelector("[data-nb]"), drawNb = ()=>{ nb.innerHTML = nudgeHTML(); wireNudge(nb, drawNb); }; drawNb();
  }});

  // --- helpers ---
  function checkAll(section, cb){ if (![...section.querySelectorAll(".card")].some(c=>!c.classList.contains("solved"))) cb(); }
  function pulseNext(){ const n=document.getElementById("next"); n.animate([{transform:"scale(1)"},{transform:"scale(1.12)"},{transform:"scale(1)"}],{duration:500,iterations:3}); }

  // --- nav ---
  const dots = document.createElement("div"); dots.className="steps-nav";
  dots.innerHTML = steps.map(()=>"<span></span>").join("");
  main.append(dots);
  steps.forEach(st=>{ st.el.classList.add("step"); main.append(st.el); });
  const nav = document.createElement("div"); nav.className="navbar";
  nav.innerHTML = `<div class="in"><button class="btn" id="prev" aria-label="السابق">→</button><span class="sname" id="sname"></span><button class="primary" id="next">التالي ←</button></div>`;
  document.body.append(nav);
  let cur=0;
  function show(i){
    if (i < 0 || i >= steps.length) return;
    cur=i; steps.forEach((st,j)=>st.el.classList.toggle("active",j===i));
    [...dots.children].forEach((d,j)=>d.classList.toggle("on",j<=i));
    document.getElementById("prev").style.visibility = i===0 ? "hidden":"visible";
    document.getElementById("next").style.visibility = i===steps.length-1 ? "hidden":"visible";
    nav.style.display = i===steps.length-1 ? "none" : "";   // the end screen has its own actions
    document.getElementById("sname").textContent = `${i+1}/${steps.length} · ${steps[i].name}`;
    closeSheet(); speechSynthesis.cancel(); if (ACTIVE_REC) ACTIVE_REC.stop();
    window.scrollTo({top:0, behavior:"instant"});
    if (steps[i].onShow) steps[i].onShow();
    // remember the step so a refresh (or coming back later) resumes here; finished lesson starts fresh
    if (i === steps.length-1) localStorage.removeItem(POS_KEY); else localStorage.setItem(POS_KEY, i);
    sessionStorage.removeItem(SCROLL_KEY);
  }
  document.getElementById("prev").onclick=()=>show(cur-1);
  document.getElementById("next").onclick=()=>show(cur+1);
  const POS_KEY = "fluent_pos_" + L.id, SCROLL_KEY = "fluent_scroll_" + L.id;
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  const savedY = +sessionStorage.getItem(SCROLL_KEY) || 0;   // read before show() clears it
  const saved = Math.min(+localStorage.getItem(POS_KEY) || 0, steps.length-2);
  show(Math.max(0, saved));
  if (savedY) setTimeout(()=>window.scrollTo({top:savedY, behavior:"instant"}), 0);
  const saveY = ()=>sessionStorage.setItem(SCROLL_KEY, Math.round(scrollY));
  let scrollT = null;
  addEventListener("scroll", ()=>{ clearTimeout(scrollT); scrollT = setTimeout(saveY, 200); }, {passive:true});
  addEventListener("pagehide", saveY);
  document.addEventListener("visibilitychange", ()=>{ if (document.hidden) saveY(); });
})();
