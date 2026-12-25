// القطعة, the whole step: the text to tap and listen to (Reader), and «خلصت القطعة».
import { Button } from "@ui/Button/Button";
import type { ContentViewProps } from "../_core/view";
import type { PassageData } from "./kind";
import { Reader } from "./Reader";
import css from "./View.module.css";

export default function PassageView({ data, onDone }: ContentViewProps<PassageData>) {
  return (
    <div data-src={__FILE__} className={css.passage}>
      <Reader data={data} what="القطعة" />
      <Button variant="primary" block icon="circle-check" onClick={onDone}>خلصت القطعة</Button>
    </div>
  );
}
