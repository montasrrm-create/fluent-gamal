// A whole-area message with what to do next: missing, offline, locked, nothing due…
import type { ComponentChildren } from "preact";
import { Card } from "../Card/Card";
import { Icon, type IconName } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import css from "./Notice.module.css";

export function Notice({ icon, title, body, children }: { icon: IconName; title: string; body: string; children?: ComponentChildren }) {
  return (
    <Card>
      <div data-src={__FILE__} class={css.box}>
        <span class={css.badge}><Icon name={icon} /></span>
        <h1 class={css.title}><Mixed text={title} /></h1>
        <p class={css.body}><Mixed text={body} /></p>
        {children}
      </div>
    </Card>
  );
}
