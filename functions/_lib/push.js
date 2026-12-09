// Daily reminders — the logic behind /api/push/* (see NOTIFICATIONS.md).
// Modelled on how Duolingo runs its reminders (KDD 2020 "sleeping, recovering bandit"):
//  - one reminder a day, at the time the learner usually practises (learned from their own practice time);
//  - nothing if they already practised today;
//  - a second, late "streak saver" only when a streak is about to break;
//  - the text is picked by a bandit: templates that bring people back within 2 hours win more often,
//    and recently seen templates are pushed down so the copy never feels repetitive;
//  - back off when ignored, and after 3 weeks of silence say goodbye and stop.
// Copy is our own (Egyptian Arabic, no emoji, no mascot).

const DAY_START = 8 * 60, DAY_END = 22 * 60 + 30;       // never ring outside 08:00–22:30 local
const SAVER_AT = 21 * 60;                                // streak saver from 21:00
const WIN_WINDOW_MS = 2 * 3600 * 1000;

// eligible(d): d = {streak, inactive (days since last practice), atRisk (streak breaks tonight)}
export const TEMPLATES = [
  // everyday
  { id: "daily-5min",   group: "daily", ok: d => d.inactive <= 1, title: "خمس دقايق بس؟", body: "درس صغير دلوقتي، وبكرة الكلام يطلع منك أسهل." },
  { id: "daily-story",  group: "daily", ok: d => d.inactive <= 1, title: "الحكاية مستنياك", body: "القصة اللي بدأتها لسه ماخلصتش. يلا نكمّلها؟" },
  { id: "daily-vibe",   group: "daily", ok: d => d.inactive <= 1, title: "وقت الإنجليزي اللي على مزاجك", body: "اقعد مرتاح، وخلّينا نلعب بالكلمات شوية." },
  { id: "daily-words",  group: "daily", ok: d => d.inactive <= 1, title: "كلماتك محتاجة مراجعة", body: "مراجعة سريعة دلوقتي تثبّتها في دماغك قبل ما تهرب." },
  { id: "daily-brain",  group: "daily", ok: d => d.inactive <= 1, title: "دماغك صاحية؟", body: "سؤالين قواعد في جيم القواعد، ونشوف هتجيب كام." },
  // streak (3+ days)
  { id: "streak-keep",  group: "streak", ok: d => d.streak >= 3 && d.inactive <= 1, title: "{n} يوم ورا بعض!", body: "ماتكسرش السلسلة. درس واحد يكفي النهارده." },
  { id: "streak-proud", group: "streak", ok: d => d.streak >= 7 && d.inactive <= 1, title: "أسبوع وأكتر من غير ما توقف", body: "{n} يوم! كمّل وخلّيها {n1}." },
  // streak saver (late, streak about to break)
  { id: "saver-tonight", group: "saver", ok: d => d.atRisk, title: "سلسلة الـ {n} يوم هتضيع الليلة", body: "فاضل كام ساعة على نص الليل. درس سريع ويتحفظ كل اللي عملته." },
  { id: "saver-quick",   group: "saver", ok: d => d.atRisk, title: "لسه فيه وقت تنقذها", body: "خمس دقايق دلوقتي، والـ {n} يوم يكمّلوا." },
  // comeback (missed 2–6 days)
  { id: "back-miss",    group: "back", ok: d => d.inactive >= 2 && d.inactive <= 6, title: "وحشتنا!", body: "الرجوع أسهل مما تتخيل. ابدأ بدرس خمس دقايق." },
  { id: "back-words",   group: "back", ok: d => d.inactive >= 2 && d.inactive <= 6, title: "الكلمات بدأت تهرب", body: "مراجعة سريعة ترجّعها قبل ما تتنسي خالص." },
  { id: "back-fresh",   group: "back", ok: d => d.inactive >= 2 && d.inactive <= 6, title: "نبدأ من جديد؟", body: "مش لازم تعوّض اللي فات. درس واحد النهارده كفاية." },
  // long break (7–20 days, every 3 days)
  { id: "long-easy",    group: "long", ok: d => d.inactive >= 7, title: "لسه مكانك محفوظ", body: "تقدمك ونقطك زي ما هي. تعالى كمّل وقت ما تحب." },
  { id: "long-story",   group: "long", ok: d => d.inactive >= 7, title: "فيه قصص جديدة مستنياك", body: "اختار أي مسار يعجبك، والدرس خمس دقايق بس." },
];
export const GOODBYE = { id: "goodbye", title: "شكل التذكير مش جايب نتيجة", body: "هنوقف الرسايل دي دلوقتي. لما تحب ترجع، إحنا هنا." };

/** Local date/time for a time zone. */
export function localNow(tz, at = new Date()) {
  let parts;
  try { parts = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(at); }
  catch { parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Cairo", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(at); }
  const g = t => parts.find(p => p.type === t).value;
  return { day: `${g("year")}-${g("month")}-${g("day")}`, min: +g("hour") * 60 + +g("minute") };
}
export const dayDiff = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 864e5);   // a - b in days

/** Decide what (if anything) to send to one device right now. Returns {kind, data} or null. */
export function decide(dev, at = new Date()) {
  const { day, min } = localNow(dev.tz, at);
  if (dev.last_active_day === day) return null;                       // already practised today
  if (min < DAY_START || min > DAY_END) return null;
  const sentToday = dev.last_sent_day === day ? dev.sent_today : 0;
  const lastActive = dev.last_active_day || (dev.created_at || "").slice(0, 10) || day;
  const inactive = Math.max(0, dayDiff(day, lastActive));
  const atRisk = dev.streak >= 1 && inactive === 1;                   // practised yesterday, not yet today
  const data = { streak: inactive <= 1 ? dev.streak : 0, inactive, atRisk };

  if (inactive >= 21) return sentToday ? null : { kind: "goodbye", data };
  if (inactive >= 7 && dev.last_sent_day && dayDiff(day, dev.last_sent_day) < 3) return null;   // every 3 days

  if (sentToday === 0 && min >= Math.max(DAY_START, Math.min(dev.remind_min, SAVER_AT - 30))) return { kind: "daily", data };
  if (sentToday === 1 && atRisk && min >= SAVER_AT && !(dev.last_template || "").startsWith("saver")) return { kind: "saver", data };
  return null;
}

/** Bandit pick: success rate (prior ~10%) through a softmax, recently-seen templates demoted. */
export function pick(kind, data, stats, recent, rnd = Math.random) {
  const pool = TEMPLATES.filter(t => (kind === "saver" ? t.group === "saver" : t.group !== "saver") && t.ok(data));
  const byId = Object.fromEntries(stats.map(s => [s.template, s]));
  const seen = (recent || "").split(",").filter(Boolean);
  const scores = pool.map(t => {
    const s = byId[t.id] || { sent: 0, wins: 0 };
    let score = (s.wins + 1) / (s.sent + 10);                         // prior ≈ 10% (typical reminder CTR)
    const age = seen.indexOf(t.id);                                    // 0 = sent last time
    if (age >= 0) score *= 0.25 + 0.15 * age;                          // recovering penalty
    return Math.exp(score / 0.15);
  });
  let r = rnd() * scores.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { r -= scores[i]; if (r <= 0) return pool[i]; }
  return pool[pool.length - 1];
}
export function fill(text, data) { return text.replace(/\{n1\}/g, data.streak + 1).replace(/\{n\}/g, data.streak); }

/** After practice: was it within 2h of our last reminder? (the bandit's reward) */
export const isWin = (dev, at = new Date()) => !!(dev.last_sent_at && dev.last_template && at - Date.parse(dev.last_sent_at) <= WIN_WINDOW_MS);

/** Learn the reminder time from when they actually practise (moving average), like Duolingo's "same time as yesterday". */
export function learnTime(old, practiceMin) {
  const m = Math.min(Math.max(practiceMin, DAY_START), SAVER_AT - 30);
  return old == null ? m : Math.round(old * 0.7 + m * 0.3);
}

// ----- Firebase Cloud Messaging (HTTP v1) -----
let cached = { token: null, exp: 0 };
const b64url = buf => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlStr = s => b64url(new TextEncoder().encode(s));

async function googleToken(sa) {
  if (cached.token && Date.now() < cached.exp - 60000) return cached.token;
  const iat = Math.floor(Date.now() / 1000);
  const head = b64urlStr(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64urlStr(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/firebase.messaging",
    aud: "https://oauth2.googleapis.com/token", iat, exp: iat + 3600 }));
  const pem = sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Uint8Array.from(atob(pem), c => c.charCodeAt(0)),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${head}.${claim}`));
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
    body: `grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=${head}.${claim}.${b64url(sig)}` });
  const j = await r.json();
  if (!j.access_token) throw new Error("google_token_failed");
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return cached.token;
}

/** Send one notification. Returns "ok" | "gone" (token dead → delete) | "error". */
export async function sendFCM(env, token, { title, body, link, tag }) {
  const sa = JSON.parse(env.FCM_SERVICE_ACCOUNT);
  const access = await googleToken(sa);
  const r = await fetch(`https://fcm.googleapis.com/v1/projects/${sa.project_id}/messages:send`, {
    method: "POST", headers: { authorization: `Bearer ${access}`, "content-type": "application/json" },
    body: JSON.stringify({ message: { token,
      data: { title, body, link, tag: tag || "daily" },
      webpush: { headers: { Urgency: "normal", TTL: "14400" }, fcm_options: { link } } } }),
  });
  if (r.ok) return "ok";
  const t = await r.text();
  if (r.status === 404 || /UNREGISTERED|registration-token-not-registered/.test(t)) return "gone";
  console.log("fcm error", r.status, t.slice(0, 300));
  return r.status === 400 && /INVALID_ARGUMENT/.test(t) && /token/i.test(t) ? "gone" : "error";
}
