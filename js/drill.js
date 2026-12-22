// ===== grammar drill engine =====
// One compact item → 7 question formats, so the same rule repeats without feeling repeated.
// item: ["sentence with {answer} inside braces", ["wrong","options"], "Arabic meaning", "optional tip"]
S.gram = S.gram || {};
const FMT_W = {mcq:3, tf:2, spot:2, type:2, order:1, listen:2, translate:2};
const FMT_NAME = {mcq:["target","اختار الصح"], tf:["scale","صح ولا غلط؟"], spot:["search","طلّع الغلطة"], type:["keyboard","اكتبها إنت"],
  order:["list-ordered","رتّب الجملة"], listen:["ear","اسمع واختار اللي اتقال"], translate:["languages","ترجمها"]};

function parseItem(it){
  const m = it[0].match(/^(.*?)\{([^}]+)\}(.*)$/);
  return {pre:m[1], ans:m[2], post:m[3], wrong:it[1], ar:it[2]||"", tip:it[3]||"", full:clean(m[1]+m[2]+m[3])};
}
// "—" means "no word here" (zero article etc.): drop it from whole sentences, label it in options
const clean = s=>s.replace(/(^|\s)—(?=\s|$)/g,"$1").replace(/\s{2,}/g," ").trim();
const withOpt = (p,o)=>clean(p.pre+o+p.post);
const optLabel = o=>o==="—" ? "— (ولا حاجة)" : o;
function normAns(s){
  return s.toLowerCase().replace(/[’‘]/g,"'").replace(/[.,!?"]/g,"")
    .replace(/\bwon't\b/g,"will not").replace(/\bcan't\b/g,"cannot").replace(/\bshan't\b/g,"shall not")
    .replace(/n't\b/g," not").replace(/'ll\b/g," will").replace(/'re\b/g," are").replace(/'ve\b/g," have").replace(/'m\b/g," am")
    .replace(/\bcan not\b/g,"cannot").replace(/\s+/g," ").trim();
}
function gstate(uid){ return S.gram[uid] = S.gram[uid] || {b:{}, rounds:0, best:0}; }
/** stars 0–3 from how many items of the unit are mastered (answered right ≥2 times in a row) */
function unitStars(u){
  const st = S.gram[u.id]; if (!st) return 0;
  const m = u.items.filter((_,i)=>(st.b[i]||0) >= 2).length / u.items.length;
  return m >= .9 ? 3 : m >= .6 ? 2 : m >= .25 ? 1 : 0;
}
const starTxt = n=>starsHTML(n);   // icon stars (no emoji)
const TRACK_PRAISE = {hp:"التعويذة اشتغلت", st:"Deal!", br:"Bars!", sl:"No cap!"};

/**
 * Run one round inside `host`.
 * pool: [{u: unit, i: itemIndex}] — can mix units (the "mix" mode).
 * Weak items come first; a wrong item comes back 2 questions later (once).
 */
function drillRound(host, pool, {n = 12, onEnd, again, head: headEl} = {}){
  const sorted = shuffle(pool).sort((a,b)=>(gstate(a.u.id).b[a.i]||0) - (gstate(b.u.id).b[b.i]||0));
  const queue = shuffle(sorted.slice(0, n));
  while (queue.length < n && pool.length) queue.push(pool[Math.floor(Math.random()*pool.length)]);
  let total = queue.length, done = 0, right = 0, firstTry = 0, combo = 0, bestCombo = 0, gained = 0, lastFmt = "";
  const back = new Set(), seen = new Set();
  // headEl (optional): put progress + combo in the page's focus bar instead of inside the card
  const headHTML = `<div class="bar"><div></div></div><span class="combo" aria-live="polite"></span>`;
  host.innerHTML = `<div class="drill">${headEl ? "" : `<div class="dhead">${headHTML}</div>`}<div class="dq"></div></div>`;
  if (headEl){ headEl.innerHTML = headHTML; headEl.classList.add("dhead"); }
  const hs = headEl || host;
  const bar = hs.querySelector(".bar>div"), comboEl = hs.querySelector(".combo"), box = host.querySelector(".dq");
  next();

  function pickFmt(p){
    const words = p.full.split(" ").length;
    const ok = Object.keys(FMT_W).filter(f=>f!==lastFmt &&
      !(f==="type" && (p.ans.split(" ").length > 4 || p.ans==="—")) &&
      !(f==="order" && (words < 4 || words > 13 || !p.ar)) &&
      !(f==="listen" && !canSpeak()) &&
      !(f==="translate" && !p.ar));
    let r = Math.random() * ok.reduce((s,f)=>s+FMT_W[f],0);
    for (const f of ok){ r -= FMT_W[f]; if (r <= 0) return f; }
    return ok[0];
  }
  function next(){
    bar.style.width = (done/total*100) + "%";
    if (!queue.length) return end();
    const q = queue.shift(), p = parseItem(q.u.items[q.i]), fmt = pickFmt(p); lastFmt = fmt;
    stopSpeak(); prefetchSpeech([p.full]);
    const head = `<div class="qtype">${ic(FMT_NAME[fmt][0])}<span>${FMT_NAME[fmt][1]}</span><span class="hint">${done+1}/${total}</span></div>`;
    const gapS = `${esc(p.pre)}<span class="gap">?</span>${esc(p.post)}`;
    const wrong3 = shuffle(p.wrong).slice(0,3);
    const fin = ok => answer(ok, q, p);

    if (fmt==="mcq" || fmt==="listen" || fmt==="translate"){
      const full = fmt !== "mcq";            // options are whole sentences
      const opts = shuffle([p.ans, ...wrong3.slice(0, full ? 2 : 3)]);
      box.innerHTML = head + (fmt==="mcq" ? `<div class="en q">${gapS}</div>`
        : fmt==="listen" ? `<button class="secondary wide" data-say>${ic("volume-2")}<span>اسمع الجملة تاني</span></button><div class="hint">الاختيارات شبه بعض، ركّز في الحتة اللي بتفرق.</div>`
        : `<div class="q ar-q">«${arT(p.ar)}»</div><div class="hint">أنهي ترجمة صح؟</div>`)
        + `<div class="opts">${opts.map(o=>`<button class="opt" data-o="${esc(o)}">${esc(full ? withOpt(p,o) : optLabel(o))}</button>`).join("")}</div>`;
      if (fmt==="listen"){ const b = box.querySelector("[data-say]"); b.onclick = ()=>speak(p.full,.9); setTimeout(()=>speak(p.full,.9), 250); }
      box.querySelectorAll(".opt").forEach(o=>o.onclick=()=>{
        if (box.dataset.done) return;
        const good = o.dataset.o === p.ans;
        box.querySelector(`.opt[data-o="${CSS.escape(p.ans)}"]`)?.classList.add("right");
        if (!good) o.classList.add("wrongpick");
        fin(good);
      });
    }
    else if (fmt==="tf"){
      const isRight = Math.random() < .5, shown = isRight ? p.full : withOpt(p, wrong3[0]);
      box.innerHTML = head + `<div class="en q big-q">${esc(shown)}</div>
        <div class="btn-row"><button class="secondary tf" data-v="1">${ic("check")}<span>صح</span></button><button class="secondary tf" data-v="0">${ic("x")}<span>غلط</span></button></div>`;
      box.querySelectorAll("[data-v]").forEach(b=>b.onclick=()=>{ if (box.dataset.done) return; fin((b.dataset.v==="1") === isRight); });
    }
    else if (fmt==="spot"){
      const w = wrong3[0];
      const toks = [...p.pre.trim().split(/\s+/).filter(Boolean).map(t=>[t,0]), [w,1], ...p.post.trim().split(/\s+/).filter(Boolean).map(t=>[t,0])];
      box.innerHTML = head + `<div class="hint">فيه حتة واحدة غلط في الجملة. دوس عليها.</div>
        <div class="bank spot">${toks.map(([t,bad])=>`<button class="chip" data-bad="${bad}">${esc(t)}</button>`).join("")}</div>`;
      box.querySelectorAll(".chip").forEach(c=>c.onclick=()=>{
        if (box.dataset.done) return;
        const good = c.dataset.bad==="1";
        c.classList.add(good ? "hit" : "miss");
        if (!good) box.querySelector('[data-bad="1"]').classList.add("hit");
        fin(good);
      });
    }
    else if (fmt==="type"){
      box.innerHTML = head + `<div class="en q">${gapS}</div><div class="hint">المعنى: ${arT(p.ar)}</div>
        <div class="type-row"><input class="en" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="اكتب الكلمة الناقصة"><button class="primary">تأكد</button></div>
        <div class="help-row"><button class="txt" data-hint>${ic("lightbulb")}<span>لمحة</span></button><button class="txt" data-idk>${ic("eye")}<span>مش عارف، وريني الإجابة</span></button></div>`;
      const inp = box.querySelector("input"), go = box.querySelector(".primary");
      const check = ()=>{ if (box.dataset.done || !inp.value.trim()) return;
        const good = normAns(inp.value) === normAns(p.ans);
        inp.classList.add(good ? "ok" : "bad"); inp.blur(); fin(good); };
      go.onclick = check; inp.onkeydown = e=>{ if (e.key==="Enter") check(); };
      box.querySelector("[data-idk]").onclick = e=>{ if (box.dataset.done) return; box.dataset.idk = "1"; e.currentTarget.closest(".help-row").remove(); inp.classList.add("bad"); inp.readOnly = true; fin(false); };
      box.querySelector("[data-hint]").onclick = e=>{ e.currentTarget.innerHTML = ic("lightbulb") + `<span>بتبدأ بـ: <b class="en">${esc(p.ans.split(" ").map(w=>w[0]+"…").join(" "))}</b></span>`; };
    }
    else if (fmt==="order"){
      const words = p.full.split(" ");
      box.innerHTML = head + `<div class="q ar-q">${arT(p.ar)}</div><div class="hint">رتّب الكلمات بالإنجليزي. عايز تشيل كلمة؟ دوس عليها فوق.</div><div class="built"></div><div class="bank"></div>
        <div class="help-row"><button class="txt" data-r>${ic("rotate-ccw")}<span>من الأول</span></button><button class="txt" data-idk>${ic("eye")}<span>مش عارف، وريني الإجابة</span></button></div>`;
      const built = box.querySelector(".built"), bank = box.querySelector(".bank");
      const fill = ()=>{ built.innerHTML = ""; bank.innerHTML = "";
        shuffle(words).forEach(w=>{ const ch=document.createElement("button"); ch.className="chip"; ch.textContent=w; bank.append(ch);
          ch.onclick=()=>{ if (box.dataset.done) return; reserveBuilt(built, words); const b=document.createElement("button"); b.className="chip"; b.textContent=w; built.append(b); ch.classList.add("used");
            b.onclick=()=>{ if (box.dataset.done) return; b.remove(); ch.classList.remove("used"); };
            if (built.children.length === words.length) fin([...built.children].map(x=>x.textContent).join(" ") === p.full); }; }); holdBuilt(built, words); };
      fill();
      box.querySelector("[data-r]").onclick = ()=>{ if (!box.dataset.done) fill(); };
      box.querySelector("[data-idk]").onclick = e=>{ if (box.dataset.done) return; box.dataset.idk = "1"; e.currentTarget.closest(".help-row").remove(); bank.style.display = "none"; fin(false); };
    }
    box.dataset.done = ""; box.dataset.idk = "";
    host.scrollIntoView({behavior:"smooth", block:"start"});
  }

  function answer(good, q, p){
    box.dataset.done = "1";
    const st = gstate(q.u.id), key = q.u.id+":"+q.i, first = !seen.has(key); seen.add(key);
    done++;
    if (good){
      right++; if (first) firstTry++;
      combo++; bestCombo = Math.max(bestCombo, combo);
      st.b[q.i] = Math.min(5, (st.b[q.i]||0) + 1);
      if (S.mist[`G:${q.u.id}:${q.i}`]) mistakeAnswer(`G:${q.u.id}:${q.i}`, true);   // practising it here counts too
      const mult = combo >= 6 ? 3 : combo >= 3 ? 2 : 1, g = 2*mult; gained += g; addXP(g);
      sfx(combo===3 || combo===6 ? "combo" : "ok");
      if (combo===3 || combo===6) toast(`Combo ×${mult}`, "xp");
    } else {
      combo = 0; st.b[q.i] = 0; sfx("bad");
      mistake(`G:${q.u.id}:${q.i}`, {t:"mcq", ar: p.ar ? "كمّل الجملة: " + p.ar : "كمّل الجملة", q: clean(p.pre + "___" + p.post),
        opts: shuffle([p.ans, ...shuffle(p.wrong).slice(0,3)]).map(optLabel), a: optLabel(p.ans), say: p.full, why: p.tip, src: q.u.ar, ...(box.dataset.idk ? {skip:1} : {})});
      if (!back.has(key)){ back.add(key); queue.splice(Math.min(2, queue.length), 0, q); total++; }
    }
    saveS();
    comboEl.innerHTML = combo >= 3 ? `${ic("zap","fill")}×${combo>=6?3:2}` : combo ? `${ic("check")}${combo}` : "";
    comboEl.classList.toggle("hot", combo >= 3);
    const fb = document.createElement("div"); fb.className = "dfb " + (good ? "ok" : "bad");
    // praise fits the rule's track (a Harry Potter line only on a Harry Potter rule), otherwise plain Arabic
    const praise = ["صح","تمام كده","برافو","وحش"].concat(TRACK_PRAISE[q.u.t] ? [TRACK_PRAISE[q.u.t]] : []);
    fb.innerHTML = `<div class="dfb-h">${ic(good ? "circle-check" : "circle-x")}<b>${good ? arT(praise[Math.floor(Math.random()*praise.length)]) : "مش دي"}</b></div>
      <button class="en say-line">${ic("volume-2")}<span>${esc(p.pre)}<b class="ans">${esc(optLabel(p.ans))}</b>${esc(p.post)}</span></button>
      ${p.ar ? `<div class="hint">${arT(p.ar)}</div>` : ""}${whyHTML(p.tip)}
      ${good && p.tip ? "" : `<details class="rule"><summary>${ic("book-open")}<span>راجع القاعدة</span>${ic("chevron-down","chev")}</summary><div>${prose(q.u.rule)}</div></details>`}
      ${good ? "" : `<div class="hint">${ic("repeat-2")} السؤال ده هيرجعلك تاني بعد شوية.</div>`}
      <button class="primary wide" data-next><span>${queue.length ? "كمّل" : "النتيجة"}</span>${ic(queue.length ? "chevron-left" : "flag")}</button>`;
    box.append(fb);
    fb.querySelector(".say-line").onclick = ()=>speak(p.full);
    speak(p.full);
    fb.querySelector("[data-next]").onclick = next;
    setTimeout(()=>fb.scrollIntoView({behavior:"smooth", block:"nearest"}), 60);
  }

  function end(){
    bar.style.width = "100%"; comboEl.textContent = "";
    const units = [...new Set(pool.map(x=>x.u))];
    units.forEach(u=>{ const st = gstate(u.id); st.rounds++; st.best = Math.max(st.best, Math.round(firstTry/Math.max(1,seen.size)*100)); });
    const acc = Math.round(firstTry / Math.max(1, seen.size) * 100);
    const bonus = acc >= 90 ? 10 : acc >= 70 ? 5 : 0; if (bonus){ addXP(bonus); gained += bonus; }
    saveS();
    if (acc >= 70){ sfx("win"); confetti(); }
    box.innerHTML = `<div class="done center"><div class="badge-ic">${ic(acc>=90 ? "trophy" : acc>=70 ? "medal" : "dumbbell")}</div>
      <h2>${acc>=90?"أسطوري":acc>=70?"جامد":"كويس، والتكرار هيثبّتها"}</h2>
      <div class="stats-row"><div><b>${acc}%</b><span>من أول مرة</span></div><div><b>${bestCombo}</b><span>أطول combo</span></div><div><b class="t-reward">+${gained}</b><span>نقطة</span></div></div>
      ${units.length===1 ? `<div class="center">${starTxt(unitStars(units[0]))}</div>` : ""}
      <p class="hint">${acc<90 ? "الجولة الجاية هتبدأ بالأسئلة اللي غلطت فيها." : "جرّب «خلطة» عشان تخلط القواعد مع بعض."}</p>
      <div class="btn-row">${again ? `<button class="secondary" data-again>${ic("rotate-ccw")}<span>جولة كمان</span></button>` : ""}<button class="primary" data-end><span>${onEnd ? "تمام" : "رجوع"}</span>${ic("chevron-left")}</button></div></div>`;
    const a = box.querySelector("[data-again]"); if (a) a.onclick = again;
    box.querySelector("[data-end]").onclick = ()=>onEnd && onEnd({acc, gained});
    if (onEnd) onEnd({acc, gained, auto:true});
  }
}
