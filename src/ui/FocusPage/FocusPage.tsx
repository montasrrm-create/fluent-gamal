// A page with one thing to do (a lesson, a round, a test): a close button on top, whatever shows progress, the content.
// The points just won show INSIDE the top row (data-toast-slot, filled by ui/Toast), so they never cover the page.
import type { ReactNode } from "react";
import { Button } from "../Button/Button";
import css from "./FocusPage.module.css";

interface Props { closeLabel: string; onClose: () => void; top?: ReactNode; children: ReactNode }

export function FocusPage({ closeLabel, onClose, top, children }: Props) {
  return (
    <main data-src={__FILE__} className={css.page}>
      <header className={css.top} data-bar><Button variant="ghost" icon="x" label={closeLabel} onClick={onClose} /><div className={css.fill}>{top}</div><div className={css.slot} data-toast-slot /></header>
      {children}
    </main>
  );
}

/** «3/8» next to a bar */
export function Counter({ now, total }: { now: number; total: number }) {
  return <bdi className={css.count}>{Math.min(now, total)}/{total}</bdi>;
}
