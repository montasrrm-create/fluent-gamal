// A page with one thing to do (a lesson, a round, a test): a close button on top, whatever shows progress, the content.
import type { ComponentChildren } from "preact";
import { Button } from "../Button/Button";
import css from "./FocusPage.module.css";

interface Props { closeLabel: string; onClose: () => void; top?: ComponentChildren; children: ComponentChildren }

export function FocusPage({ closeLabel, onClose, top, children }: Props) {
  return (
    <main data-src={__FILE__} class={css.page}>
      <header class={css.top}><Button variant="ghost" icon="x" label={closeLabel} onClick={onClose} /><div class={css.fill}>{top}</div></header>
      {children}
    </main>
  );
}

/** «3/8» next to a bar */
export function Counter({ now, total }: { now: number; total: number }) {
  return <bdi class={css.count}>{Math.min(now, total)}/{total}</bdi>;
}
