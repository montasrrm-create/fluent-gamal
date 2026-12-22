// A gentle offer with one action and «مش دلوقتي».
import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import { Icon, type IconName } from "../Icon/Icon";
import css from "./Nudge.module.css";

interface Props { icon: IconName; children: ReactNode; action?: { text: string; run: () => void } | undefined; onDismiss?: (() => void) | undefined }

export function Nudge({ icon, children, action, onDismiss }: Props) {
  return (
    <aside data-src={__FILE__} className={css.nudge}>
      <Icon name={icon} />
      <div className={css.body}>
        <p className={css.text}>{children}</p>
        {action && <Button onClick={action.run}>{action.text}</Button>}
      </div>
      {onDismiss && <Button variant="ghost" icon="x" label="مش دلوقتي" onClick={onDismiss} />}
    </aside>
  );
}
