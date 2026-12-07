// ===== lesson engine: builds steps from a lesson data object =====
(function(){
  const id = new URLSearchParams(location.search).get("id");
  const L = lessonById(id);
  const main = document.getElementById("main");
  renderTop();
  if (!L){ main.innerHTML = `<div class="card center"><h2>الدرس ده مش موجود</h2><a class="primary" href="index.html" style="padding:9px 16px;border-radius:10px">ارجع للرئيسية</a></div>`; return; }
  const T = trackOf(L.id);
  document.documentElement.style.setProperty("--track", T.color);
  document.title = `${L.ar} — Fluent Gamal`;
  let lessonXP = 0;
  const xp = n=>{ lessonXP += n; addXP(n); };
  const wordMap = {}; (L.words||[]).forEach(w=>wordMap[w[0].toLowerCase()] = w);

  const steps = [];
  const head = `<div class="hint">${T.emoji} ${T.name} · ${L.min||8} دقايق</div><h1>${esc(L.ar)}</h1>`;

  // --- story ---
  if (L.story){
    const s = document.createElement("section");
    const paras = L.story.text.split(/\n\s*\n/).map(p=>"<p>"+esc(p).replace(/\[([^\]|]+)(?:\|([^\]]+))?\]/g,
      (m,disp,key)=>`<span class="w" data-k="${(key||disp).toLowerCase()}">${disp}</span>`)+"</p>").join("");
    s.innerHTML = `${head}<p class="muted">${L.intro||"اسمع القصة الأول من غير ما تقرا، وبعدين اقراها ودوس على الكلام الدهبي."}</p>
      <div class="row"><button class="play" data-r="0.92">▶️ اسمع</button><button class="btn" data-r="0.75">🐢 أبطأ</button><button class="btn" data-stop>⏹️</button></div>
      <div class="card story en"><h3>${esc(L.story.title)}</h3>${paras}<span class="tip" dir="rtl">👆 دوس على أي كلمة دهبي</span></div>`;
    const plain = L.story.text.replace(/\[([^\]|]+)(?:\|[^\]]+)?\]/g,"$1");
    s.querySelectorAll("[data-r]").forEach(b=>b.onclick=()=>speak(L.story.title+". "+plain, +b.dataset.r));
    s.querySelector("[data-stop]").onclick=()=>speechSynthesis.cancel();
    s.querySelectorAll(".w").forEach(w=>w.onclick=()=>{
      const d = wordMap[w.dataset.k]; speak(w.textContent, .85);
      s.querySelector(".tip").innerHTML = d ? `<b class="en" style="color:var(--gold)">${esc(d[0])}</b> = ${esc(d[1])}${d[2]?`<br><span class="hint en">${esc(d[2])}</span>`:""}` : esc(w.textContent);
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
    s.innerHTML = `<h2>📚 كلمات الدرس</h2><p class="muted">دوس على أي كلمة عشان تسمعها، وقولها بصوت عالي وراه.</p>
      <div class="wordlist">${L.words.map(w=>`<div class="wcard"><div class="t">🔊 ${esc(w[0])}</div><div>${esc(w[1])}</div>${w[2]?`<div class="hint en say">${esc(w[2])}</div>`:""}</div>`).join("")}</div>`;
    s.querySelectorAll(".t").forEach(t=>t.onclick=()=>speak(t.textContent.replace("🔊",""),.85));
    s.querySelectorAll(".say").forEach(t=>t.onclick=()=>speak(t.textContent));
    steps.push({el:s, name:"الكلمات"});

    // --- match ---
    const m = document.createElement("section");
    const ws = shuffle(L.words).slice(0,8);
    m.innerHTML = `<h2>🧩 وصّل الكلمة بمعناها</h2><p class="muted">دوس على الكلمة وبعدين على معناها. كل توصيلة صح بـ 5 نقط.</p>
      <div class="card match"><div class="col en" data-c="en"></div><div class="col" data-c="ar"></div></div><div class="fb"></div>`;
    const cEn = m.querySelector('[data-c=en]'), cAr = m.querySelector('[data-c=ar]'), fb = m.querySelector(".fb");
    let pe=null, pa=null, done=0;
    shuffle(ws).forEach(w=>{ const t=document.createElement("div"); t.className="tile"; t.textContent=w[0]; t.dataset.k=w[0]; cEn.append(t);
      t.onclick=()=>{ cEn.querySelectorAll(".tile").forEach(x=>x.classList.remove("sel")); t.classList.add("sel"); pe=t; speak(w[0],.85); chk(); }; });
    shuffle(ws).forEach(w=>{ const t=document.createElement("div"); t.className="tile"; t.textContent=w[1]; t.dataset.k=w[0]; cAr.append(t);
      t.onclick=()=>{ cAr.querySelectorAll(".tile").forEach(x=>x.classList.remove("sel")); t.classList.add("sel"); pa=t; chk(); }; });
    function chk(){
      if(!pe||!pa) return;
      if (pe.dataset.k===pa.dataset.k){ [pe,pa].forEach(x=>{x.classList.remove("sel");x.classList.add("ok")}); xp(5); done++;
        fb.className="fb ok"; fb.textContent = done===ws.length ? "🔥 كلها صح! دوس التالي" : "✔️ صح"; }
      else { [pe,pa].forEach(x=>{x.classList.add("wrong"); setTimeout(()=>x.classList.remove("wrong","sel"),350)}); fb.className="fb bad"; fb.textContent="❌ جرّب تاني"; }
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
      c.innerHTML = `<div class="en">${i+1}. ${esc(g[0]).replace("___",'<span class="gap">?</span>')}</div>
        <div class="bank">${shuffle(opts).map(o=>`<span class="chip">${esc(o)}</span>`).join("")}</div><div class="fb"></div>`;
      let tries=0, solved=false;
      c.querySelectorAll(".chip").forEach(ch=>ch.onclick=()=>{
        if (solved) return; tries++; const fb=c.querySelector(".fb");
        if (ch.textContent===g[1]){ solved=true; c.querySelector(".gap").textContent=g[1]; c.querySelector(".bank").style.display="none";
          fb.className="fb ok"; fb.textContent = tries===1 ? "✔️ من أول مرة! +10" : "✔️ صح +3"; xp(tries===1?10:3);
          speak(g[0].replace("___",g[1])); }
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
      c.innerHTML = `<div class="en" style="font-weight:600">${i+1}. ${esc(q[0])}</div><div class="opts">${q[1].map((o,k)=>`<div class="opt" data-k="${k}">${esc(o)}</div>`).join("")}</div><div class="fb"></div>`;
      let answered=false;
      c.querySelectorAll(".opt").forEach(o=>o.onclick=()=>{
        if (answered) return; answered=true; const k=+o.dataset.k, fb=c.querySelector(".fb");
        c.querySelector(`.opt[data-k="${q[2]}"]`).classList.add("right");
        if (k===q[2]){ fb.className="fb ok"; fb.textContent="✔️ صح! +10"; xp(10); } else { o.classList.add("wrongpick"); fb.className="fb bad"; fb.textContent="❌ الإجابة الصح باللون الأخضر"; }
        if (q[3]){ const w=document.createElement("div"); w.className="why"; w.innerHTML="💡 "+q[3]; c.append(w); }
      });
      s.append(c);
    });
    steps.push({el:s, name:"اختبار"});
  }

  // --- word order ---
  if (L.order && L.order.length){
    const s = document.createElement("section");
    s.innerHTML = `<h2>🧱 رتّب الجملة</h2><p class="muted">دوس على الكلمات بالترتيب الصح. ده بيدرّبك تبني الجملة بالإنجليزي من غير ما تترجم من العربي.</p>`;
    L.order.forEach((sent,i)=>{
      const words = sent.split(" ");
      const c=document.createElement("div"); c.className="card";
      c.innerHTML = `<div class="hint">جملة ${i+1}</div><div class="built"></div><div class="bank"></div>
        <div class="row" style="margin-top:8px"><button class="btn" data-a="reset">↩️ من الأول</button><button class="primary" data-a="check">تأكد</button></div><div class="fb"></div>`;
      const built=c.querySelector(".built"), bank=c.querySelector(".bank"), fb=c.querySelector(".fb");
      let tries=0, solved=false;
      function fill(){ built.innerHTML=""; bank.innerHTML="";
        shuffle(words.map((w,k)=>[w,k])).forEach(([w])=>{ const ch=document.createElement("span"); ch.className="chip"; ch.textContent=w; bank.append(ch);
          ch.onclick=()=>{ if(solved) return; const b=document.createElement("span"); b.className="chip"; b.textContent=w; built.append(b); ch.classList.add("used");
            b.onclick=()=>{ if(solved) return; b.remove(); ch.classList.remove("used"); }; }; }); }
      fill();
      c.querySelector('[data-a=reset]').onclick=()=>{ if(!solved){ fill(); fb.textContent=""; } };
      c.querySelector('[data-a=check]').onclick=()=>{
        if (solved) return; tries++;
        const got=[...built.children].map(x=>x.textContent).join(" ");
        if (got===sent){ solved=true; fb.className="fb ok"; fb.textContent= tries===1?"✔️ ممتاز! +15":"✔️ صح +5"; xp(tries===1?15:5); speak(sent); }
        else if (built.children.length<words.length){ tries--; fb.className="fb bad"; fb.textContent="لسه فيه كلمات ماستخدمتهاش"; }
        else { fb.className="fb bad"; fb.textContent = tries>=2 ? "❌ الصح: "+sent : "❌ قريب! جرّب تاني"; }
      };
      s.append(c);
    });
    steps.push({el:s, name:"رتّب"});
  }

  // --- shadowing (speaking) ---
  if (L.shadow && L.shadow.length){
    const s = document.createElement("section");
    s.innerHTML = `<h2>🎤 قول ورايا</h2><p class="muted">اسمع الجملة، وبعدين دوس 🎤 وقولها. هقولك قد إيه نطقك قريب منها. لو جبت 70% أو أكتر بتاخد 15 نقطة.</p>`;
    L.shadow.forEach((sent,i)=>{
      const c=document.createElement("div"); c.className="card";
      c.innerHTML = `<div class="en" style="font-weight:600;font-size:1.1rem">${esc(sent)}</div>
        <div class="row" style="margin-top:8px"><button class="play">🔊 اسمع</button><button class="btn" data-slow>🐢</button><button class="btn mic">🎤 قول</button></div>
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
        if (r.score>=70 && best<70){ xp(15); } best=Math.max(best,r.score);
      }});
      s.append(c);
    });
    steps.push({el:s, name:"كلام"});
  }

  // --- mission ---
  if (L.mission){
    const s = document.createElement("section");
    s.innerHTML = `<h2>🏁 المهمة</h2><div class="card"><div class="en" style="font-weight:700;font-size:1.05rem">${esc(L.mission[0])}</div>
      <p class="hint">${esc(L.mission[1]||"")}</p><textarea class="en" placeholder="اتكلم 🎤 أو اكتب…"></textarea>
      <div class="row" style="margin-top:8px"><button class="btn mic">🎤 اتكلم بالإنجليزي</button><span class="hint" data-n></span></div></div>
      <div class="card"><b>📨 عايز تصحيح؟</b><p class="hint">دوس «انسخ» وابعتها لـ Claude في المحادثة، هيصحّحها لك ويقولك ازاي تقولها بشكل أحسن.</p>
      <button class="btn" data-copy>📋 انسخ المهمة</button></div>`;
    const ta=s.querySelector("textarea");
    ta.value = S.missions[L.id] || "";
    ta.oninput=()=>{ S.missions[L.id]=ta.value; saveS(); };
    micButton({btn:s.querySelector(".mic"), note:s.querySelector("[data-n]"), target:ta});
    s.querySelector("[data-copy]").onclick=(e)=>{
      navigator.clipboard.writeText(`صحّح المهمة دي (${L.id} — ${L.ar}):\nQ: ${L.mission[0]}\nA: ${ta.value}`);
      e.target.textContent="✅ اتنسخت";
    };
    steps.push({el:s, name:"المهمة"});
  }

  // --- done ---
  const fin = document.createElement("section");
  steps.push({el:fin, name:"تم", onShow(){
    const first = !S.done[L.id];
    if (first){ xp(25); }
    S.done[L.id] = {date:localDate(), xp:lessonXP};
    (L.words||[]).forEach(srsAdd); saveS();
    const nx = nextLesson();
    fin.innerHTML = `<div class="card center"><div class="big">🏆</div><h1>خلصت الدرس!</h1>
      <p>جمعت <b style="color:var(--gold)">${lessonXP}</b> نقطة ${first?"(منهم 25 بونص إنك خلصته)":""}</p>
      <p class="muted">الكلمات (${(L.words||[]).length}) اتضافت للمراجعة، هتظهر لك تاني في الوقت المناسب عشان ماتنساهاش.</p>
      <div class="row" style="justify-content:center">
        ${nx?`<a class="primary" style="padding:10px 18px;border-radius:10px" href="lesson.html?id=${nx.id}">الدرس الجاي: ${esc(nx.ar)} ←</a>`:""}
        <a class="btn" style="padding:10px 18px;border-radius:10px" href="index.html">🏠 الرئيسية</a>
        <a class="btn" style="padding:10px 18px;border-radius:10px" href="review.html">🔁 مراجعة</a>
      </div></div>`;
  }});

  // --- nav ---
  const dots = document.createElement("div"); dots.className="steps-nav";
  dots.innerHTML = steps.map(()=>"<span></span>").join("");
  main.append(dots);
  steps.forEach(st=>{ st.el.classList.add("step"); main.append(st.el); });
  const nav = document.createElement("div"); nav.className="navbar";
  nav.innerHTML = `<div class="in"><button class="ghost" id="prev">→ السابق</button><span class="hint" id="sname"></span><button class="primary" id="next">التالي ←</button></div>`;
  document.body.append(nav);
  let cur=0;
  function show(i){
    cur=i; steps.forEach((st,j)=>st.el.classList.toggle("active",j===i));
    [...dots.children].forEach((d,j)=>d.classList.toggle("on",j<=i));
    document.getElementById("prev").style.visibility = i===0 ? "hidden":"visible";
    document.getElementById("next").style.visibility = i===steps.length-1 ? "hidden":"visible";
    document.getElementById("sname").textContent = `${i+1}/${steps.length} · ${steps[i].name}`;
    speechSynthesis.cancel(); if (ACTIVE_REC) ACTIVE_REC.stop(); scrollTo({top:0});
    if (steps[i].onShow) steps[i].onShow();
  }
  document.getElementById("prev").onclick=()=>show(cur-1);
  document.getElementById("next").onclick=()=>show(cur+1);
  show(0);
})();
