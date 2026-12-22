// Where toast() messages appear.
import { Icon } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import { useStore } from "../hooks/useStore";
import { toasts, type ToastMessage } from "./toast";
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

/** points show at the top: at the bottom they covered the explanation being read */
function Host({ list, top = false }: { list: ToastMessage[]; top?: boolean }) {
  return (
    <div data-src={__FILE__} className={top ? `${css.host} ${css.top}` : css.host} role="status" aria-live="polite">
      {list.map(t => <p key={t.id} className={`${css.toast} ${css[t.tone] ?? ""}`}><Icon name={ICON[t.tone]} /><span><Mixed text={t.text} /></span></p>)}
    </div>
  );
}
