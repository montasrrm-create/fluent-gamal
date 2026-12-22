// The column a page's content sits in, with its title, a back link and an intro line.
import type { ComponentChildren } from "preact";
import { Icon } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import css from "./Page.module.css";

interface Props { title?: string; intro?: string; back?: { href: string; text: string } | undefined; wide?: boolean; children: ComponentChildren }

export function Page({ title, intro, back, wide = false, children }: Props) {
  return (
    <main data-src={__FILE__} class={`${css.page} ${wide ? css.wide : ""}`}>
      {back && <a class={css.back} href={back.href}><Icon name="chevron-right" /><span>{back.text}</span></a>}
      {title && <h1 class={css.title}><Mixed text={title} /></h1>}
      {intro && <p class={css.intro}><Mixed text={intro} /></p>}
      {children}
    </main>
  );
}

/** a titled part of a page */
export function Section({ title, id, children }: { title: string; id?: string; children: ComponentChildren }) {
  return <section data-src={__FILE__} class={css.section} id={id}><h2 class={css.heading}><Mixed text={title} /></h2>{children}</section>;
}
