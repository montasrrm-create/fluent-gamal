// One celebration card over the page: icon, title, a line and one button. Enter, Escape or a tap outside closes it.
import { useEffect, useRef } from "react";
import { Button } from "../Button/Button";
import { Icon, type IconName } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import css from "./Celebration.module.css";

export interface CelebrationProps { icon: IconName; kicker: string; title: string; line: string; onClose: () => void }

export function Celebration({ icon, kicker, title, line, onClose }: CelebrationProps) {
  const card = useRef<HTMLDivElement>(null);
  useEffect(() => { card.current?.querySelector("button")?.focus({ preventScroll: true }); }, []);
  return (
    <div data-src={__FILE__} className={css.back} role="dialog" aria-modal="true" aria-label={title}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }} onKeyDown={e => { if (e.key === "Escape") onClose(); }}>
      <div className={css.card} ref={card}>
        <span className={css.badge}><Icon name={icon} /></span>
        <p className={css.kicker}>{kicker}</p>
        <h2 className={css.title}><Mixed text={title} /></h2>
        <p className={css.line}>{line}</p>
        <Button variant="primary" block onClick={onClose}>تمام</Button>
      </div>
    </div>
  );
}
