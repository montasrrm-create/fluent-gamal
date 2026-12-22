// A set of answer options laid out in tidy rows: two per row, an odd last one takes the whole row.
import type { ReactNode } from "react";
import css from "./ChoiceGroup.module.css";

export function ChoiceGroup({ children }: { children: ReactNode }) {
  return <div data-src={__FILE__} className={css.group}>{children}</div>;
}
