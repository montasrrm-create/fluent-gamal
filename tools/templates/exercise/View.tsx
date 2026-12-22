// __NAME__, one item. TODO describe the interaction.
import { Card } from "@ui/Card/Card";
import type { ExerciseViewProps } from "../_core/view";
import type { __Pascal__Item } from "./kind";
import css from "./View.module.css";

export default function __Pascal__View({ item }: ExerciseViewProps<__Pascal__Item>) {
  return (
    <Card>
      <p data-src={__FILE__} className={css.prompt} lang="en" dir="ltr">{item.prompt}</p>
    </Card>
  );
}
