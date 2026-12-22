// A set of answer options laid out in tidy rows: two per row, an odd last one takes the whole row.
import type { ReactNode } from "react";
import css from "./ChoiceGroup.module.css";

export function ChoiceGroup({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return <div data-src={__FILE__} className={center ? `${css.group} ${css.center}` : css.group}>{children}</div>;
}
