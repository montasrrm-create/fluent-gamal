// One step: what to do, the page to open, the excerpt or the code, then its questions.
import type { ReactNode } from "react";
import { skillName, type Step } from "@exercises/_lab/lab";
import { LinkButton } from "@ui/Button/LinkButton";
import { Mixed, TextBlock } from "@ui/Mixed/Mixed";
import css from "./Lab.module.css";

export function LabStep({ step, at, total, children }: { step: Step; at: number; total: number; children: ReactNode }) {
  return (
    <section data-src={__FILE__} className={css.step}>
      <header className={css.headBox}>
        <p className={css.kicker}><Mixed text={`خطوة ${at + 1} من ${total}: ${skillName(step.skill)}`} /></p>
        <h2 className={css.stepTitle}><Mixed text={step.title} /></h2>
        <TextBlock text={step.lead} className={css.soft} />
      </header>
      {step.links?.map(l => <LinkButton key={l.url} href={l.url} external block icon="book-open"><Mixed text={l.label} /></LinkButton>)}
      {step.quote && <blockquote className={css.quote} lang="en" dir="ltr">{step.quote}</blockquote>}
      {step.code && <pre className={css.code} lang="en" dir="ltr">{step.code}</pre>}
      {children}
    </section>
  );
}
