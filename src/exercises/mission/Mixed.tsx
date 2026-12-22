// Text that may be Arabic, English or both: English-only text is one LTR block; mixed text is Arabic (RTL)
// with every English run isolated as <span lang="en" dir="ltr">.
import { hasArabic, splitScripts } from "./splitScripts";

export function Mixed({ text, class: cls }: { text: string; class?: string }) {
  if (!hasArabic(text)) return <p data-src={__FILE__} class={cls} lang="en" dir="ltr">{text}</p>;
  return (
    <p data-src={__FILE__} class={cls} lang="ar" dir="rtl">
      {splitScripts(text).map((r, k) => (r.en ? <span key={k} lang="en" dir="ltr">{r.text}</span> : r.text))}
    </p>
  );
}
