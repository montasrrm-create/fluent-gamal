// A link that looks like a Button (it opens a page, so it can be opened in a new tab too).
import type { ComponentChildren } from "preact";
import { Icon, type IconName } from "../Icon/Icon";
import css from "./Button.module.css";

interface Props { href: string; variant?: "primary" | "secondary" | "ghost"; size?: "md" | "lg"; block?: boolean; icon?: IconName; external?: boolean; children: ComponentChildren }

export function LinkButton({ href, variant = "secondary", size = "md", block = false, icon, external = false, children }: Props) {
  const cls = [css.button, css[variant], size === "lg" && css.lg, block && css.block, css.link].filter(Boolean).join(" ");
  return (
    <a data-src={__FILE__} class={cls} href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
      {icon && <Icon name={icon} />}
      <span class={css.text}>{children}</span>
    </a>
  );
}
