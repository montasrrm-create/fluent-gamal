// Which unit is open and which word Tab lands on; arrows walk the words. Closing is the card's own work (MeaningCard).
import { sideFor, type CardSide } from "../_core/MeaningCard";
import { useCallback, useRef, useState, type KeyboardEvent } from "react";

export interface Picked { p: number; unit: number; token: number; side: CardSide }

const STEP: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 };

export function useSelection(first: { p: number; token: number }) {
  const root = useRef<HTMLDivElement>(null);
  const [picked, setPicked] = useState<Picked | null>(null);
  const [rover, setRover] = useState(first);
  const onPick = useCallback((p: number, unit: number, token: number) => {
    const el = root.current?.querySelector(`[data-w="${p}:${token}"]`);
    setPicked({ p, unit, token, side: el ? sideFor(el) : "bottom" });
    setRover({ p, token });
  }, []);

  const word = (id: string) => root.current?.querySelector<HTMLElement>(`[data-w="${id}"]`);
  const close = () => {
    if (picked) word(`${picked.p}:${picked.token}`)?.focus({ preventScroll: true });
    setPicked(null);
  };
  const onKeyDown = (e: KeyboardEvent) => {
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

  return { root, picked, rover, onPick, close, onKeyDown };
}
