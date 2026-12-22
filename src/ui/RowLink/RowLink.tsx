// A full-width row that opens a page: icon, title, a hint under it, anything at the end.
import type { ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import css from "./RowLink.module.css";

interface Props { href: string; start?: ReactNode; title: ReactNode; hint?: ReactNode; end?: ReactNode }

export function RowLink({ href, start, title, hint, end }: Props) {
  return (
    <a data-src={__FILE__} className={css.row} href={href}>
      {start}
      <span className={css.grow}><b>{title}</b>{hint && <span className={css.hint}>{hint}</span>}</span>
      {end ?? <Icon name="chevron-left" />}
    </a>
  );
}
