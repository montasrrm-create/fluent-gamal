// A gentle offer with one action and «مش دلوقتي».
import type { ComponentChildren } from "preact";
import { Button } from "../Button/Button";
import { Icon, type IconName } from "../Icon/Icon";
import css from "./Nudge.module.css";

interface Props { icon: IconName; children: ComponentChildren; action?: { text: string; run: () => void } | undefined; onDismiss?: (() => void) | undefined }

export function Nudge({ icon, children, action, onDismiss }: Props) {
  return (
    <aside data-src={__FILE__} class={css.nudge}>
      <Icon name={icon} />
      <div class={css.body}>
        <p class={css.text}>{children}</p>
        {action && <Button onClick={action.run}>{action.text}</Button>}
      </div>
      {onDismiss && <Button variant="ghost" icon="x" label="مش دلوقتي" onClick={onDismiss} />}
    </aside>
  );
}
