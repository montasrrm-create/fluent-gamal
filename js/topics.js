// ===== all topics: every track and lesson, plus the grammar library. Secondary: home stays "one thing to do". =====
(function(){
  const main = document.getElementById("main");
  let openId = null;
  function draw(){
    renderTop(); renderTabs("profile");
    const nx = pathNext();
    if (openId === null) openId = "";   // every topic starts closed: the learner opens the one they want (Gamal, 2026-12-10)
    const units = allUnits(true), gStars = GRAMMAR.reduce((s,u)=>s + unitStars(u), 0);
    main.innerHTML = `<a class="txt back-link" href="profile.html">${ic("chevron-right")}<span>البروفايل</span></a>
      <h1 class="page-title">كل المواضيع</h1><p class="muted">مسارك في الرئيسية بيختار لك لوحده. هنا تقدر تختار أي درس بنفسك.</p>
      <a class="row-item" href="grammar.html"><span class="tile-ic lg">${ic("dumbbell")}</span>
        <span class="grow"><b>مكتبة القواعد</b><span class="hint"><bdi>${units.length}</bdi> قاعدة · <bdi>${gStars}</bdi> نجمة من <bdi>${GRAMMAR.length*3}</bdi></span></span>${ic("chevron-left","chev")}</a>
      <h2 class="sec-title">المسارات</h2><div class="tracks">${TRACKS.map(t=>{
        const all = allLessons(true).filter(l=>l.track === t.id), ls = all.filter(l=>!l.locked), dn = ls.filter(l=>S.done[l.id]).length;
        const open = openId === t.id, mine = interests().includes(t.id);
        return `<div class="track acc ${open ? "open" : ""}" data-t="${t.id}">
          <button class="acc-h" aria-expanded="${open}" aria-controls="tr-${t.id}">${trackIcon(t, true)}
            <span class="grow"><b>${arT(t.name)}${adultBadge(t)}${mine ? `<span class="lvbadge">من اهتماماتك</span>` : ""}</b><span class="hint">${ls.length || !all.length ? `<bdi>${dn}</bdi> من <bdi>${ls.length}</bdi> دروس` : `<bdi>${all.length}</bdi> دروس Pro`}</span>
            <span class="bar"><span style="width:${ls.length ? dn/ls.length*100 : 0}%"></span></span></span>${ic("chevron-down","chev")}</button>
          <div class="acc-b" id="tr-${t.id}"><div class="rv-in"><p class="hint desc">${rich(t.desc)}</p>
            <ol>${all.map(l=>`<li><a href="lesson.html?id=${encodeURIComponent(l.id)}"><span class="lt">${arT(l.ar)}<span class="lvbadge">${l.level}</span>${l.tier === "pro" ? CONTENT.badge(l.locked) : ""}</span>
              ${S.done[l.id] ? ic("circle-check","t-ok") : `<span class="hint"><bdi>${l.min || 8}</bdi> د</span>`}</a></li>`).join("")}</ol></div></div></div>`; }).join("")}</div>`;
    main.querySelectorAll(".acc-h").forEach(b=>b.onclick = ()=>{
      const box = b.parentElement, was = box.classList.contains("open");
      main.querySelectorAll(".acc.open").forEach(x=>{ x.classList.remove("open"); x.querySelector(".acc-h").setAttribute("aria-expanded", false); });
      if (!was){ box.classList.add("open"); b.setAttribute("aria-expanded", true); }
      openId = was ? "" : box.dataset.t;
    });
  }
  document.addEventListener("cloud-change", draw);
  document.addEventListener("content-change", draw);
  draw();
  if (typeof CONTENT !== "undefined") CONTENT.load();
})();
