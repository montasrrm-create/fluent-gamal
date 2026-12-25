// Where toast() messages appear: between the bars (ui/layers/place.ts), never over the progress, the exit or the tabs.
import { useLayoutEffect, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Icon } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import { useStore } from "../hooks/useStore";
import { toasts, type ToastMessage } from "./toast";
import { roomBetweenBars } from "../layers/place";
import css from "./Toasts.module.css";

const ICON = { ok: "circle-check", bad: "circle-x", info: "info", points: "star" } as const;

export function Toasts() {
  const all = useStore(toasts, t => t.get());
  return (
    <>
      <Host list={all.filter(t => t.tone !== "points")} />
      <Host list={all.filter(t => t.tone === "points")} top />
    </>
  );
}

/** points show at the top: at the bottom they covered the explanation being read. On a focus page (a lesson, a lab)
 *  the newest one goes inside its top row, next to the progress, so it covers nothing at all. */
function Host({ list, top = false }: { list: ToastMessage[]; top?: boolean }) {
  const [place, setPlace] = useState<CSSProperties>({});
  const [slot, setSlot] = useState<Element | null>(null);
  const shown = list.length > 0;
  useLayoutEffect(() => {
    if (!shown) return;
    if (top) setSlot(document.querySelector("[data-toast-slot]"));
    const room = roomBetweenBars(), gap = 12;
    setPlace(top ? { insetBlockStart: room.top + gap, insetBlockEnd: "auto" } : { insetBlockEnd: window.innerHeight - room.bottom + gap });
  }, [shown, top]);
  if (top && slot?.isConnected) {
    const last = list.at(-1);
    return createPortal(<div data-src={__FILE__} role="status" aria-live="polite">{last && <p key={last.id} className={`${css.toast} ${css.inRow} ${css.points}`}><Icon name={ICON.points} /><span><Mixed text={last.text} /></span></p>}</div>, slot);
  }
  return (
    <div data-src={__FILE__} className={top ? `${css.host} ${css.top}` : css.host} style={place} role="status" aria-live="polite">
      {list.map(t => <p key={t.id} className={`${css.toast} ${css[t.tone] ?? ""}`}><Icon name={ICON[t.tone]} /><span><Mixed text={t.text} /></span></p>)}
    </div>
  );
}
