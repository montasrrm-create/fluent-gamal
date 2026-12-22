// One glossary term: its speaker button, the English on its own line and the Arabic under it.
// Every list of terms uses it, so they all line up the same way.
import type { ReactNode } from "react";
import { Mixed } from "../Mixed/Mixed";
import css from "./TermRow.module.css";

export function TermRow({ en, ar, action }: { en: string; ar: string; action: ReactNode }) {
  return (
    <div data-src={__FILE__} className={css.term}>
      {action}
      <div className={css.words}>
        <span className={css.en} lang="en" dir="ltr">{en}</span>
        <span className={css.ar}><Mixed text={ar} /></span>
      </div>
    </div>
  );
}
