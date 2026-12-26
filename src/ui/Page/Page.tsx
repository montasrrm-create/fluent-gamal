// The column a page's content sits in, with its title, a back link and an intro line. On a tab's own page (tab) the
// title is for screen readers only: the learner just tapped that tab and sees it lit, a big title would be empty room.
import type { ReactNode } from "react";
import { Icon } from "../Icon/Icon";
import { Mixed } from "../Mixed/Mixed";
import css from "./Page.module.css";

interface Props { title?: string; intro?: string; back?: { href: string; text: string } | undefined; wide?: boolean; tab?: boolean; children: ReactNode }

export function Page({ title, intro, back, wide = false, tab = false, children }: Props) {
  return (
    <main data-src={__FILE__} className={`${css.page} ${wide ? css.wide : ""}`}>
      {back && <a className={css.back} href={back.href}><Icon name="chevron-right" /><span>{back.text}</span></a>}
      {title && <h1 className={tab ? css.hidden : css.title}><Mixed text={title} /></h1>}
      {intro && <p className={css.intro}><Mixed text={intro} /></p>}
      {children}
    </main>
  );
}

/** a titled part of a page */
export function Section({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return <section data-src={__FILE__} className={css.section} id={id}><h2 className={css.heading}><Mixed text={title} /></h2>{children}</section>;
}
