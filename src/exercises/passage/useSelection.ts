// Which unit is open and which word Tab lands on; arrows walk the words, Escape or a tap on empty space closes.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";

export interface Picked { p: number; unit: number; token: number }

const STEP: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

export function useSelection(first: { p: number; token: number }) {
  const root = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [rover, setRover] = useState(first);
  const onPick = useCallback((p: number, unit: number, token: number) => {
    setPicked({ p, unit, token });
    setRover({ p, token });
  }, []);

  const word = (id: string) => root.current?.querySelector<HTMLElement>(`[data-w="${id}"]`);
  // the card sits over the bottom of the screen: a tapped word under it is scrolled back into sight
  useEffect(() => {
    const el = picked && word(`${picked.p}:${picked.token}`);
    const card = root.current?.querySelector("[data-card]");
    if (el && card && el.getBoundingClientRect().bottom > card.getBoundingClientRect().top) el.scrollIntoView?.({ block: "center" });
  }, [picked]);

  const close = () => {
    if (picked) word(`${picked.p}:${picked.token}`)?.focus();
    setPicked(null);
  };
  const walk = (e: KeyboardEvent) => {
    const step = STEP[e.key], here = (e.target as HTMLElement).dataset.w;
    if (step === undefined || here === undefined) return;
    const all = [...(root.current?.querySelectorAll<HTMLElement>("[data-w]") ?? [])];
    const next = all[all.findIndex(x => x.dataset.w === here) + step];
    if (!next?.dataset.w) return;
    e.preventDefault();
    const [p = 0, token = 0] = next.dataset.w.split(":").map(Number);
    setRover({ p, token });
    next.focus();
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape" && picked) close();
    else walk(e);
  };
  const onClick = (e: MouseEvent) => {
    if (!(e.target as Element).closest("[data-w], [data-card], button")) setPicked(null);
  };

  return { root, picked, rover, onPick, close, onKeyDown, onClick };
}
