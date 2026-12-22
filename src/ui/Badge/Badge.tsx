// A tiny label: a level (B1), «Pro», a count.
import type { ComponentChildren } from "preact";
import { Icon, type IconName } from "../Icon/Icon";
import css from "./Badge.module.css";

export function Badge({ children, icon, tone = "plain" }: { children: ComponentChildren; icon?: IconName | undefined; tone?: "plain" | "gold" | "danger" }) {
  return <span data-src={__FILE__} class={`${css.badge} ${css[tone] ?? ""}`}>{icon && <Icon name={icon} />}{children}</span>;
}

/** a track with explicit language */
export const AdultBadge = () => <Badge tone="danger"><bdi dir="ltr">+18</bdi></Badge>;

export const ProBadge = ({ locked }: { locked: boolean }) => <Badge tone="gold" icon={locked ? "lock" : undefined}>Pro</Badge>;
