// Shared by the browser tests: the layout check, a silent device, and a learner to start from.
import type { Page } from "@playwright/test";

export async function overflowing(page: Page) {
  return page.evaluate(() => {
    const W = document.documentElement.clientWidth, out: string[] = [];
    const scrolls = (el: Element) => /auto|scroll|hidden|clip/.test(getComputedStyle(el).overflowX);
    for (const el of document.body.querySelectorAll<HTMLElement>("*")) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      const pastEdge = r.right > W + 1 || r.left < -1;
      const spills = el.scrollWidth > el.clientWidth + 1 && !scrolls(el) && el.clientWidth > 0;
      if (!pastEdge && !spills) continue;
      const owner = el.closest<HTMLElement>("[data-src]")?.dataset.src ?? "?";
      const what = pastEdge ? `past the edge [${Math.round(r.left)}..${Math.round(r.right)} of ${W}]` : `content ${el.scrollWidth}px in a ${el.clientWidth}px box`;
      out.push(`${owner} <${el.tagName.toLowerCase()}> ${what} "${(el.textContent ?? "").trim().slice(0, 60)}"`);
    }
    return out;
  });
}

// Layout only: no sound, no microphone. The device APIs are removed before the page loads, so the services take their
// "this device can't" path (which must not break the screen either). Real audio in headless Chrome crashed the browser.
export const NO_AUDIO = () => {
  for (const k of ["speechSynthesis", "SpeechSynthesisUtterance", "AudioContext", "webkitAudioContext", "SpeechRecognition", "webkitSpeechRecognition"]) {
    Object.defineProperty(window, k, { value: undefined, configurable: true });
  }
  HTMLMediaElement.prototype.play = () => Promise.reject(new Error("no audio in tests"));
};

/** someone who has practised: three finished lessons, mistakes of every form, words due, a unit played */
export const LEARNER = {
  xp: 340, goal: 50, streak: { last: null, count: 0 }, daily: { date: null, xp: 0 }, missions: {}, cel: {}, lvlSeen: 2, ptsSeen: 1,
  done: { "hp-01": { date: "2026-12-01", xp: 80 }, "hp-02": { date: "2026-12-02", xp: 80 }, "st-01": { date: "2026-12-03", xp: 80 } },
  srs: { "give up": { ar: "يستسلم / يبطّل", ex: "Never give up on your friends.", box: 1, due: "2026-12-01" }, "find out": { ar: "يعرف / يكتشف", ex: "", box: 0, due: "2026-12-01" } },
  mist: {
    "L:hp-01:g:0": { t: "mcq", ar: "كمّل الجملة", q: "He never ___ on his friends.", opts: ["gave up", "looked for", "ran into"], a: "gave up", say: "He never gave up on his friends.", src: "أول درس", ok: 0, at: 1 },
    "L:hp-01:o:0": { t: "order", en: "He was looking for his toad.", ar: "كان بيدوّر على الضفدعة بتاعته.", src: "أول درس", ok: 0, at: 2 },
    "L:hp-01:q:0": { t: "mcq", ar: "اختار الصح", q: "What was Neville looking for?", opts: ["His toad", "His book"], a: "His toad", src: "أول درس", skip: 1, ok: 0, at: 3 },
  },
  gram: { "g-pp": { b: { 0: 3, 1: 2 }, rounds: 2, best: 75 }, "g-pres": { b: { 0: 3 }, rounds: 1, best: 60 } },
  profile: { level: "A2", interests: ["hp", "st"], onb: 1, at: 1 },
};

/** a silent phone with this progress saved (null = a first visit) */
export async function openAs(page: Page, state: object | null, address: string): Promise<string[]> {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.addInitScript(NO_AUDIO);
  await page.addInitScript(s => { if (s && !localStorage.getItem("fluent_v1")) localStorage.setItem("fluent_v1", s); }, state ? JSON.stringify(state) : null);
  await page.route(u => u.pathname.startsWith("/api/"), r => r.fulfill({ status: 503, contentType: "application/json", body: '{"error":"test"}' }));
  await page.goto(address);
  return errors;
}
