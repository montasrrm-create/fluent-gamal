// A whole-area message with what to do next: missing, offline, locked, nothing due…
import type { ReactNode } from "react";
import { Card } from "../Card/Card";
import { Icon, type IconName } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import css from "./Notice.module.css";

export function Notice({ icon, title, body, children }: { icon: IconName; title: string; body: string; children?: ReactNode }) {
  return (
    <Card>
      <div data-src={__FILE__} className={css.box}>
        <span className={css.badge}><Icon name={icon} /></span>
        <h1 className={css.title}><Mixed text={title} /></h1>
        <p className={css.body}><Mixed text={body} /></p>
        {children}
      </div>
    </Card>
  );
}
