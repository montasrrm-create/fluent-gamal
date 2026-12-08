// ===== optional account =====
// Guest mode is the default: everything works without signing in (progress in localStorage).
// Signed in with Google (Firebase Auth) → progress is merged with the account copy and synced to D1 via /api (batched).
// Firebase project "gamalwebsite" (montasrrm@gmail.com), Auth only (Google provider). Public values, safe to ship in the page.
const FIREBASE_CONFIG = {apiKey: "AIzaSyC-7LdRq7zS9702NUwzy3picTAHnlS7E6g", authDomain: "gamalwebsite.firebaseapp.com",
  projectId: "gamalwebsite", appId: "1:938952471982:web:c7d63c134a65e6b042043f"};
const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
const CLOUD = window.CLOUD = {enabled: !!FIREBASE_CONFIG, user: null, token: null, lastSync: null, error: false,
  signIn(){}, signOut(){}};

if (FIREBASE_CONFIG) start().catch(()=>{ CLOUD.error = true; emit(); });

async function start(){
  const [{initializeApp}, A] = await Promise.all([import(SDK+"firebase-app.js"), import(SDK+"firebase-auth.js")]);
  const auth = A.getAuth(initializeApp(FIREBASE_CONFIG));
  CLOUD.signIn = ()=>A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(e=>{
    console.error("sign-in failed:", e && e.code, e);
    if (e && e.code === "auth/popup-closed-by-user") return;
    toast("ماقدرناش نسجّل الدخول، جرّب تاني","bad"); });
  CLOUD.signOut = async ()=>{ await push(); await A.signOut(auth); };
  let pulledFor = null;
  A.onIdTokenChanged(auth, async u=>{
    CLOUD.user = u; CLOUD.token = u ? await u.getIdToken() : null;
    if (u && pulledFor !== u.uid){ pulledFor = u.uid; await pull(); }
    emit();
  });
  setInterval(()=>{ if (S_DIRTY) push(); }, 30000);                       // batched writes (free-tier friendly)
  setInterval(async ()=>{ if (CLOUD.user) CLOUD.token = await CLOUD.user.getIdToken(); }, 40*60*1000);
  addEventListener("pagehide", ()=>push(true));
  document.addEventListener("visibilitychange", ()=>{ if (document.hidden) push(true); });
}

const api = (method, body, keepalive)=>fetch("/api/progress", {method, keepalive,
  headers: {authorization: "Bearer " + CLOUD.token, "content-type": "application/json"}, body: body && JSON.stringify(body)});

async function pull(){
  try{
    const r = await api("GET"); if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    const merged = mergeState(JSON.parse(JSON.stringify(S)), j.data);
    Object.keys(S).forEach(k=>delete S[k]); Object.assign(S, merged);
    saveS(); await push();
    renderTop(); document.dispatchEvent(new Event("progress-synced"));
  }catch(e){ CLOUD.error = true; }
}
async function push(keepalive){
  if (!CLOUD.user || !CLOUD.token || !S_DIRTY) return;
  S_DIRTY = false;
  try{
    const r = await api("PUT", {data: S}, keepalive); if (!r.ok) throw new Error(r.status);
    CLOUD.lastSync = new Date(); CLOUD.error = false; emit();
  }catch(e){ S_DIRTY = true; CLOUD.error = true; }
}
function emit(){ document.dispatchEvent(new Event("cloud-change")); }
