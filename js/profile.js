// ===== profile: who you are, your plan, your settings (everything used rarely lives here, not on home) =====
(function(){
  const main = document.getElementById("main");
  const WA = "https://wa.me/201024531452?text=";
  let SUB = null, subFor = undefined, subBusy = false;   // /api/me/subscription result for the signed-in uid
  const day = iso=>{ const d = new Date(iso); return isNaN(d) ? "" : `${d.getDate()}/${d.getMonth()+1}/${d.getFullYear()}`; };
  const waLink = email=>WA + encodeURIComponent(`أهلًا، عايز أشترك في FluentVibes Pro.\nالإيميل بتاعي: ${email || ""}`);

  function whoHTML(){
    const C = CL(), u = C.user, lv = levelInfo(), st = streakNow();
    const pct = lv.next ? Math.round((S.xp - lv.base) / (lv.next - lv.base) * 100) : 100;
    const sync = C.error ? "المزامنة واقفة، هنجرّب تاني لوحدنا" : C.lastSync ? "اتحفظ الساعة " + clock(C.lastSync) : "تقدّمك محفوظ على حسابك";
    return `<div class="card who">
      <div class="who-top"><span class="me big">${meIcon()}</span>
        <div class="m-who grow"><b>${u ? esc(u.displayName || u.email || "") : "ضيف"}</b>
          <span class="hint who-mail">${u ? `<bdi>${esc(u.email || "")}</bdi>` : "تقدّمك على الجهاز ده بس"}</span>
          ${u ? `<span class="hint who-sync ${C.error ? "t-bad" : ""}">${ic(C.error ? "triangle-alert" : "cloud")}<span>${sync}</span></span>` : ""}</div></div>
      <div class="who-stats">
        <div><b class="en-num">${(S.profile && S.profile.level) || "—"}</b><span>مستواك</span></div>
        <div><b class="en-num t-reward">${S.xp}</b><span>نقطة</span></div>
        <div><b class="en-num">${st}</b><span>${st === 1 ? "يوم" : "أيام"} ورا بعض</span></div>
      </div>
      <div class="who-rank"><div class="m-row"><span>رتبتك: <b>${arT(lv.name)}</b></span><span class="hint">${lv.next ? `فاضل <bdi>${lv.next - S.xp}</bdi> نقطة` : "أعلى رتبة"}</span></div>
        <div class="bar"><div style="width:${pct}%"></div></div></div>
    </div>
    ${C.enabled && !u ? `<div class="card guest-card"><div class="m-title">${ic("cloud")}<span>سجّل عشان تقدّمك يتحفظ على أي جهاز</span></div>
      <p class="hint">نقطك وكلماتك وغلطاتك هتتنقل لحسابك زي ما هي، ومفيش حاجة هتتمسح.</p>
      <button class="primary wide" data-a="in">${ic("cloud")}<span>الدخول بحساب Google</span></button></div>` : ""}`;
  }

  function subHTML(){
    const u = CL().user;
    const head = plan=>`<div class="sub-head"><span class="tile-ic lg" style="--tc:${plan === "pro" ? "var(--reward)" : "var(--primary)"}">${ic(plan === "pro" ? "sparkles" : "book-open")}</span>
      <div class="grow"><span class="hint">خطتك</span><b class="sub-plan">${plan === "pro" ? "Pro" : "المجانية"}</b></div></div>`;
    if (!u) return head("free") + `<p class="hint">كل الدروس والقواعد الموجودة دلوقتي مجانية. Pro فيه محتوى جديد بيتضاف كل شوية.</p>
      ${CL().enabled ? `<button class="secondary wide" data-a="in">${ic("cloud")}<span>سجّل دخول الأول عشان تشترك</span></button>` : ""}`;
    if (!SUB){ const o = acctSnap(); if (o && o.user.uid === u.uid && o.sub) SUB = Object.assign({}, o.sub, {cached: 1}); }   // last confirmed plan, shown at once
    if (!SUB) return `<div class="skel" style="height:58px"></div><div class="skel" style="height:18px;width:70%"></div><div class="skel" style="height:48px"></div>`;
    const pro = SUB.plan === "pro", hist = SUB.history || [];
    const ST = {active:"شغال", ended:"خلص", upcoming:"هيبدأ بعدين", revoked:"اتلغى"};
    return head(SUB.plan) + (SUB.err ? `<p class="hint">${ic("triangle-alert")} مش قادرين نجيب بيانات الاشتراك دلوقتي. جرّب تاني بعد شوية.</p>` : "")
      + (pro && SUB.ends_at ? `<p class="sub-end">${ic("timer")}<span>شغال لحد <bdi>${day(SUB.ends_at)}</bdi></span></p>` : !SUB.err ? `<p class="hint">كل الدروس والقواعد الحالية مجانية ليك. Pro بيفتح المحتوى الجديد اللي بيتضاف كل شوية.</p>` : "")
      + `<a class="${pro ? "secondary" : "primary"} wide" href="${waLink(SUB.email || u.email)}" target="_blank" rel="noopener">${ic("messages-square")}<span>${pro ? "جدّد الاشتراك على واتساب" : "اشترك في Pro"}</span></a>
      ${pro ? "" : `<p class="hint center">هيفتح واتساب برسالة جاهزة فيها إيميلك، وبنفعّلك في أقرب وقت.</p>`}
      ${hist.length ? `<details class="hist"><summary>${ic("list-ordered")}<span>سجل الاشتراكات (<bdi>${hist.length}</bdi>)</span>${ic("chevron-down","chev")}</summary>
        <ul>${hist.map(h=>`<li><span><b>Pro</b> · <bdi>${h.months}</bdi> ${h.months > 2 ? "شهور" : h.months === 2 ? "شهرين" : "شهر"}</span>
          <span class="hint"><bdi>${day(h.starts_at)}</bdi> ← <bdi>${day(h.ends_at)}</bdi></span><span class="pill ${h.status}">${ST[h.status] || h.status}</span></li>`).join("")}</ul></details>` : ""}`;
  }
  async function loadSub(){
    const C = CL(), uid = C.user ? C.user.uid : null;
    if (!uid || C.pending || !C.token || subFor === uid || subBusy) return;   // needs the real sign-in (a token)
    subBusy = true;
    if (SUB && !SUB.cached) SUB = null;              // another account: never show the previous one's plan
    const before = JSON.stringify(SUB && {...SUB, cached: 0});
    try{
      const r = await fetch("/api/me/subscription", {headers: {authorization: "Bearer " + C.token}});
      if (!r.ok) throw r.status;
      SUB = await r.json(); acctSet(uid, "sub", SUB);
    }catch(e){
      const o = acctSnap();                          // server hiccup: the last confirmed plan beats a guess
      SUB = o && o.user.uid === uid && o.sub ? Object.assign({}, o.sub, {err: 1})
        : {plan: (typeof CONTENT !== "undefined" && CONTENT.state.plan === "pro") ? "pro" : "free", history: [], err: 1, email: C.user.email};
    }
    subFor = uid; subBusy = false;
    if (JSON.stringify({...SUB, cached: 0}) === before) return;   // same as what is on screen: no redraw, no flicker
    // after subscribing, Pro content opens right away (no reload, progress untouched)
    if (!SUB.err && typeof CONTENT !== "undefined" && CONTENT.state.plan !== SUB.plan){ CONTENT.state.plan = SUB.plan; document.dispatchEvent(new Event("content-change")); }
    const box = document.getElementById("sub"); if (box){ box.innerHTML = subHTML(); box.classList.add("fade-in"); wire(box); }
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
        </select><button class="txt" data-m="ptest">${ic("bell")}<span>ابعت تجربة</span></button></div>` : `<div class="hint">مرة واحدة في اليوم، ومش هنبعت لو ذاكرت خلاص.</div>`}</div>`;
  }
  function settingsHTML(){
    const P = PU();
    return `<h2 class="sec-title" id="goal">الإعدادات</h2><div class="m-group">
      <div class="m-item stack"><div class="m-title">${ic("target")}<span>هدف كل يوم</span></div>
        <div class="seg" role="radiogroup" aria-label="هدف كل يوم">${[[30,"خفيف"],[50,"عادي"],[100,"جامد"],[200,"وحش"]].map(([g,n])=>
          `<button role="radio" aria-checked="${S.goal===g}" data-g="${g}" class="${S.goal===g?"on":""}">${g}<small>${n}</small></button>`).join("")}</div>
        <div class="hint">عدد النقط اللي عايز تجمعها كل يوم. التمرين الواحد بيجيب حوالي 50.</div></div>
      <div class="m-item stack"><div class="m-title">${ic("gauge")}<span>سرعة النطق</span></div>
        <div class="seg" role="radiogroup" aria-label="سرعة النطق">${Object.entries(TTS_SPEEDS).map(([k, v])=>{ const on = (S.speed || TTS_SPEED_DEFAULT) === k;
          return `<button role="radio" aria-checked="${on}" data-sp="${k}" class="${on?"on":""}">${v.n}<small>${v.h.replace("حوالي ", "").replace(" كلمة في الدقيقة", " كلمة/د")}</small></button>`; }).join("")}</div>
        <div class="hint">كل الأصوات في التطبيق بتمشي على السرعة دي، وزرار «أبطأ» بيبطّأها أكتر. دوس على أي سرعة وهتسمع مثال.</div></div>
      ${reminderBlock()}
      <label class="m-item switch"><span class="m-title">${ic("volume-2")}<span class="grow"><span>الأصوات</span><span class="hint">الكليك، والصح والغلط</span></span></span>
        <input type="checkbox" role="switch" data-m="snd" ${S.sound===false?"":"checked"}></label>
      ${P && P.canInstall ? `<button class="m-item" data-m="inst"><span class="m-title">${ic("smartphone")}<span>ثبّت التطبيق على جهازك</span></span>${ic("chevron-left","chev")}</button>` : ""}
    </div>`;
  }
  function learnHTML(){
    return `<h2 class="sec-title">التعلّم</h2><div class="m-group">
      <a class="m-item" href="topics.html"><span class="m-title">${ic("map")}<span>كل المواضيع</span></span><span class="hint">اختار درس بنفسك</span>${ic("chevron-left","chev")}</a>
      <a class="m-item" href="start.html?step=test"><span class="m-title">${ic("gauge")}<span>أعد اختبار المستوى</span></span><span class="hint">${S.profile && S.profile.tested ? "" : "لسه ماعملتوش"}</span>${ic("chevron-left","chev")}</a>
      <a class="m-item" href="start.html?step=interests"><span class="m-title">${ic("sparkles")}<span>غيّر اهتماماتك</span></span><span class="hint">${(n=>n === 1 ? "موضوع واحد" : n === 2 ? "موضوعين" : n + " مواضيع")((S.profile && S.profile.interests || []).length)}</span>${ic("chevron-left","chev")}</a>
    </div>`;
  }

  function draw(){
    renderTop(); renderTabs("profile");
    const u = CL().user;
    const keep = scrollY, histOpen = !!(document.querySelector(".hist") || {}).open;
    main.innerHTML = `<h1 class="page-title">البروفايل</h1>
      <div class="prof-grid"><div class="prof-col">${whoHTML()}<div class="card sub-card" id="pro"><div id="sub">${subHTML()}</div></div>${learnHTML()}</div>
        <div class="prof-col">${settingsHTML()}
          ${u ? `<button class="m-out" data-a="out">${ic("log-out")}<span>خروج من الحساب</span></button>` : ""}</div></div>`;
    wire(main);
    const h = main.querySelector(".hist"); if (h && histOpen) h.open = true;
    scrollTo({top: keep, behavior: "instant"});
    loadSub();
  }
  function wire(root){
    const C = CL(), P = PU();
    const on = (sel, f)=>root.querySelectorAll(sel).forEach(b=>b.onclick = f);
    on('[data-a="in"]', ()=>C.signIn());
    on('[data-a="out"]', async ()=>{ await C.signOut(); subFor = undefined; SUB = null; toast("خرجت من الحساب. تقدّمك فاضل على الجهاز ده", "info"); });
    const snd = root.querySelector('[data-m="snd"]'); if (snd) snd.onchange = e=>{ S.sound = e.target.checked; saveS(); if (S.sound) sfx("ok"); };
    root.querySelectorAll("[data-g]").forEach(b=>b.onclick = ()=>{ S.goal = +b.dataset.g; saveS();
      root.querySelectorAll("[data-g]").forEach(x=>{ const o = x === b; x.classList.toggle("on", o); x.setAttribute("aria-checked", o); });
      toast(`هدفك بقى ${S.goal} نقطة في اليوم`, "info"); });
    root.querySelectorAll("[data-sp]").forEach(b=>b.onclick = ()=>{ S.speed = b.dataset.sp; saveS();
      root.querySelectorAll("[data-sp]").forEach(x=>{ const o = x === b; x.classList.toggle("on", o); x.setAttribute("aria-checked", o); });
      speak("Hi! Is this speed comfortable for you? Great, let's keep going."); });
    const sw = root.querySelector('[data-m="push"]');
    if (sw) sw.onchange = async e=>{ e.target.disabled = true;
      if (e.target.checked) await enableReminder(); else { await P.disable(); toast("وقّفنا التذكير اليومي", "info"); }
      draw(); };
    const tm = root.querySelector('[data-m="ptime"]');
    if (tm) tm.onchange = e=>{ P.setTime(e.target.value === "auto" ? null : +e.target.value).then(()=>toast("اتغيّر وقت التذكير", "ok")).catch(()=>toast("ماتغيّرش، جرّب تاني", "bad")); };
    const pt = root.querySelector('[data-m="ptest"]');
    if (pt) pt.onclick = async ()=>{ pt.disabled = true; const j = await P.test().catch(()=>null);
      toast(j && j.ok ? "اتبعت، بص على الإشعارات" : j && j.error === "slow_down" ? "استنى دقيقة وجرّب تاني" : "ماوصلش، جرّب كمان شوية", j && j.ok ? "ok" : "bad");
      setTimeout(()=>{ pt.disabled = false; }, 4000); };
    const ins = root.querySelector('[data-m="inst"]'); if (ins) ins.onclick = ()=>P.install();
  }
  document.addEventListener("cloud-change", draw);
  document.addEventListener("progress-synced", draw);
  draw();
  if (location.hash) setTimeout(()=>{ const t = document.querySelector(location.hash); if (t) t.scrollIntoView({behavior:"smooth", block:"start"}); }, 80);
  flushCelebrations();
  if (typeof CONTENT !== "undefined") CONTENT.load();
})();
