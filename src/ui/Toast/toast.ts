// A short message at the bottom of the screen. toast() can be called from anywhere; <Toasts/> (once per page) shows it.
export type Tone = "ok" | "bad" | "info" | "points";
export interface ToastMessage { id: number; text: string; tone: Tone }

const SHOW_MS = 2600;
let list: ToastMessage[] = [], next = 1;
const listeners = new Set<() => void>();
const set = (l: ToastMessage[]) => { list = l; listeners.forEach(f => f()); };

export function toast(text: string, tone: Tone = "info"): void {
  const id = next++;
  set([...list.slice(-1), { id, text, tone }]);
  setTimeout(() => set(list.filter(t => t.id !== id)), SHOW_MS);
}

export const toasts = {
  get: () => list,
  subscribe(l: () => void) { listeners.add(l); return () => { listeners.delete(l); }; },
};
