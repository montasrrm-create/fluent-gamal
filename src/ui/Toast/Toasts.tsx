// Where toast() messages appear.
import { Icon } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import { useStore } from "../hooks/useStore";
import { toasts } from "./toast";
import css from "./Toasts.module.css";

const ICON = { ok: "circle-check", bad: "circle-x", info: "info", points: "star" } as const;

export function Toasts() {
  const list = useStore(toasts, t => t.get());
  return (
    <div data-src={__FILE__} className={css.host} role="status" aria-live="polite">
      {list.map(t => <p key={t.id} className={`${css.toast} ${css[t.tone] ?? ""}`}><Icon name={ICON[t.tone]} /><span><Mixed text={t.text} /></span></p>)}
    </div>
  );
}
