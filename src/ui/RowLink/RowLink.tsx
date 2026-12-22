// A full-width row that opens a page: icon, title, a hint under it, anything at the end.
import type { ComponentChildren } from "preact";
import { Icon } from "../Icon/Icon";
import css from "./RowLink.module.css";

interface Props { href: string; start?: ComponentChildren; title: ComponentChildren; hint?: ComponentChildren; end?: ComponentChildren }

export function RowLink({ href, start, title, hint, end }: Props) {
  return (
    <a data-src={__FILE__} class={css.row} href={href}>
      {start}
      <span class={css.grow}><b>{title}</b>{hint && <span class={css.hint}>{hint}</span>}</span>
      {end ?? <Icon name="chevron-left" />}
    </a>
  );
}
