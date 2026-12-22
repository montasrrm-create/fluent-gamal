// ===== optional account =====
// Guest mode is the default: everything works without signing in (progress in localStorage).
// Signed in with Google (Firebase Auth) → progress is merged with the account copy and synced to D1 via /api (batched).
// Firebase project "gamalwebsite" (montasrrm@gmail.com), Auth only (Google provider). Public values, safe to ship in the page.
// Google's sign-in window names the authDomain ("continue to …"). On our own sites the auth helper pages are served from
// the site itself (functions/_middleware.js proxies /__/auth/* to Firebase), and the OAuth client lists both
// https://fluent-gamal.pages.dev/__/auth/handler and the dev one as redirect URIs. Anywhere else (localhost) → Firebase's.
const AUTH_DOMAIN = /^(dev\.)?fluent-gamal\.pages\.dev$/.test(location.hostname) ? location.hostname : "gamalwebsite.firebaseapp.com";
const FIREBASE_CONFIG = {apiKey: "AIzaSyC-7LdRq7zS9702NUwzy3picTAHnlS7E6g", authDomain: AUTH_DOMAIN,
  projectId: "gamalwebsite", appId: "1:938952471982:web:c7d63c134a65e6b042043f", messagingSenderId: "938952471982"};
// Web Push certificate (public half of the VAPID pair) from Firebase console → Cloud Messaging.
const VAPID_KEY = "BCFeqkT5k71z-mkFpdvBK99Ossgu3l7SsjiSqc_bINgDX9YNxef8OucuslVfI7K6xZtS5HBThZLOJ_1U9w9VRRo";
const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const CLOUD = window.CLOUD = {enabled: !!FIREBASE_CONFIG, user: null, token: null, lastSync: null, error: false,
  signIn(){ if (typeof signInSheet === "function") signInSheet(); }, google: null, signOut(){}};

let pulledFor = null;   // uid whose account copy was merged in on this page load
if (FIREBASE_CONFIG) start().catch(e=>{ CLOUD.error = true; if (window.logErr) logErr("auth_load_failed", (e && e.message) || String(e)); emit(); });

// always show the account chooser (a learner may have more than one Google account on the phone)
function gProvider(A){ const p = new A.GoogleAuthProvider(); p.setCustomParameters({prompt: "select_account"}); return p; }

async function start(){
  const [{initializeApp}, A] = await Promise.all([import(SDK+"firebase-app.js"), import(SDK+"firebase-auth.js")]);
  const auth = A.getAuth(initializeApp(FIREBASE_CONFIG));
  // signIn() = our sheet (common.js signInSheet) → its button calls google() = the Firebase popup, inside the tap
  CLOUD.signIn = ()=>signInSheet();
  CLOUD.google = ()=>A.signInWithPopup(auth, gProvider(A)).catch(e=>{
    console.error("sign-in failed:", e && e.code, e);
    if (e && /popup-closed-by-user|cancelled-popup-request/.test(e.code)) return;
    if (window.logErr) logErr("auth_signin_failed", (e && e.code) || (e && e.message) || String(e));
    toast("ماقدرناش نسجّل الدخول، جرّب تاني","bad"); });
  CLOUD.signOut = async ()=>{ await push(); await A.signOut(auth); };   // the progress stays on this device (now as a guest)
  A.onIdTokenChanged(auth, async u=>{
    CLOUD.user = u; CLOUD.token = u ? await u.getIdToken() : null;
    CLOUD.ready = true;                                  // from here on the pages trust CLOUD, not the device copy (common.js CL)
    if (u) acctRemember(u); else acctForget();
    if (u && !CLOUD.token && window.logErr) logErr("auth_no_token", "signed in but no id token");
    if (!u) pulledFor = null;
    else if (pulledFor !== u.uid){ emit(); await pull(); }   // show who it is now; the progress merge follows
    emit();
  });
  // batched writes (free-tier friendly); a failed first pull is retried before anything is written
  setInterval(()=>{ if (CLOUD.user && pulledFor !== CLOUD.user.uid) pull().then(emit); else if (S_DIRTY) push(); }, 30000);
  setInterval(async ()=>{ if (CLOUD.user) try { CLOUD.token = await CLOUD.user.getIdToken(); } catch(e){ if (window.logErr) logErr("auth_token_refresh_failed", (e && e.code) || String(e)); } }, 40*60*1000);
  addEventListener("pagehide", ()=>push(true));
  document.addEventListener("visibilitychange", ()=>{ if (document.hidden) push(true); });
}

const api = (method, body, keepalive)=>fetch("/api/progress", {method, keepalive,
  headers: {authorization: "Bearer " + CLOUD.token, "content-type": "application/json"}, body: body && JSON.stringify(body)});

// Sign-in never wipes anything: the guest progress on this device is MERGED with the account copy
// (union of lessons, max XP, best SRS box, mistakes, interests/level by last edit), then saved back.
// The server merges again on every PUT (server/modules/progress/merge.ts), so two devices can't overwrite each other.
// Nothing is written to the account before the first successful pull (a failed GET must never lead to a blind PUT).
async function pull(){
  const uid = CLOUD.user && CLOUD.user.uid; if (!uid) return;
  try{
    const r = await api("GET"); if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    const merged = mergeState(JSON.parse(JSON.stringify(S)), j.data);
    Object.keys(S).forEach(k=>delete S[k]); Object.assign(S, merged);
    pulledFor = uid; CLOUD.error = false;
    saveS(); await push();
    renderTop(); document.dispatchEvent(new Event("progress-synced"));
  }catch(e){ CLOUD.error = true; if (window.logErr) logErr("sync_pull_failed", navigator.onLine === false ? "offline" : (e && e.message) || String(e)); }
}
async function push(keepalive){
  if (!CLOUD.user || !CLOUD.token || !S_DIRTY || pulledFor !== CLOUD.user.uid) return;
  S_DIRTY = false;
  try{
    const r = await api("PUT", {data: S}, keepalive); if (!r.ok) throw new Error(r.status);
    CLOUD.lastSync = new Date(); CLOUD.error = false; emit();
  }catch(e){ S_DIRTY = true; CLOUD.error = true; if (!keepalive) if (window.logErr) logErr("sync_push_failed", navigator.onLine === false ? "offline" : (e && e.message) || String(e)); }
}
function emit(){ document.dispatchEvent(new Event("cloud-change")); }

// ===== PWA + daily reminders (Firebase Cloud Messaging) =====
// Device-local (not synced): the FCM token belongs to this browser. See NOTIFICATIONS.md.
const PKEY = "fluent_push";
const ps = ()=>{ try{ return JSON.parse(localStorage.getItem(PKEY)) || {}; }catch(e){ return {}; } };
const psSave = o=>localStorage.setItem(PKEY, JSON.stringify(o));
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
let swReg = null, installEvt = null;
const PUSH = window.PUSH = {
  get on(){ return !!ps().on; },
  get min(){ return ps().min ?? null; },                        // null = automatic (follows practice time)
  get canAsk(){ return !!VAPID_KEY && "Notification" in window && "serviceWorker" in navigator && "PushManager" in window; },
  get denied(){ return "Notification" in window && Notification.permission === "denied"; },
  get needsInstall(){ return isIOS && !standalone; },           // iOS only allows web push from the home-screen app
  get canInstall(){ return !!installEvt; },
  install(){ if (!installEvt) return; installEvt.prompt(); installEvt.userChoice.finally(()=>{ installEvt = null; emit(); }); },
  enable, disable, setTime, test,
};
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").then(r=>{ swReg = r; refresh(); }).catch(()=>{});
addEventListener("beforeinstallprompt", e=>{ e.preventDefault(); installEvt = e; emit(); });
addEventListener("appinstalled", ()=>{ installEvt = null; emit(); });

const papi = (sub, body)=>fetch("/api/push/" + sub, {method: "POST",
  headers: Object.assign({"content-type": "application/json"}, CLOUD.token ? {authorization: "Bearer " + CLOUD.token} : {}),
  body: JSON.stringify(body)});
const tz = ()=>{ try{ return Intl.DateTimeFormat().resolvedOptions().timeZone || "Africa/Cairo"; }catch(e){ return "Africa/Cairo"; } };
const lastActive = ()=>dailyXP() > 0 ? localDate() : (S.streak.last || null);

async function fcmToken(){
  const [{initializeApp, getApps, getApp}, M] = await Promise.all([import(SDK+"firebase-app.js"), import(SDK+"firebase-messaging.js")]);
  if (!(await M.isSupported())) throw new Error("unsupported");
  const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
  const reg = swReg || await navigator.serviceWorker.ready;
  return {token: await M.getToken(M.getMessaging(app), {vapidKey: VAPID_KEY, serviceWorkerRegistration: reg}), M, app};
}
async function enable(min = null){
  if (!PUSH.canAsk) throw new Error("unsupported");
  const perm = await Notification.requestPermission();
  if (perm !== "granted") { emit(); return false; }
  const {token} = await fcmToken();
  const r = await papi("subscribe", {token, tz: tz(), remindMin: min, streak: streakNow(), lastActiveDay: lastActive()});
  if (!r.ok) throw new Error("subscribe " + r.status);
  psSave({on: true, token, min, pinged: dailyXP() > 0 ? localDate() : null});
  emit(); return true;
}
async function disable(){
  const p = ps();
  if (p.token) papi("unsubscribe", {token: p.token}).catch(()=>{});
  try{ const {M, app} = await fcmToken(); await M.deleteToken(M.getMessaging(app)); }catch(e){}
  psSave({on: false}); emit();
}
async function setTime(min){
  const p = ps(); if (!p.on) return;
  p.min = min; psSave(p);
  await papi("settings", {token: p.token, enabled: true, remindMin: min});
}
async function test(){ const p = ps(); if (p.on) return papi("test", {token: p.token}).then(r=>r.json()); }

// On every page load: keep the token fresh, and tell the server about today's practice once.
async function refresh(){
  const p = ps();
  if (!p.on || !PUSH.canAsk || Notification.permission !== "granted") return;
  try{
    const {token} = await fcmToken();
    if (token !== p.token){ p.token = token; psSave(p);
      await papi("subscribe", {token, tz: tz(), remindMin: p.min ?? null, streak: streakNow(), lastActiveDay: lastActive()}); }
  }catch(e){}
  ping();
}
function ping(){
  const p = ps(); const day = localDate();
  if (!p.on || !p.token || p.pinged === day || dailyXP() <= 0) return;
  const d = new Date();
  papi("activity", {token: p.token, day, min: d.getHours()*60 + d.getMinutes(), streak: streakNow()})
    .then(r=>{ if (r.ok){ p.pinged = day; psSave(p); } else if (r.status === 404){ p.token = null; psSave(p); refresh(); } }).catch(()=>{});
}
document.addEventListener("practiced", ping);
