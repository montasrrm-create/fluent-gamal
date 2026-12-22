// What is said after an answer: right or not, the English to hear, then «ليه؟».
import { Icon } from "@ui/Icon/Icon";
import { Mixed } from "@ui/Mixed/Mixed";
import { Why } from "@ui/Why/Why";
import { SpeakButton } from "../_core/SpeakButton";
import css from "./Verdict.module.css";

interface Props { good: boolean; title: string; note?: string | undefined; say?: string | undefined; why?: string | undefined }

export function Verdict({ good, title, note, say, why }: Props) {
  return (
    <div data-src={__FILE__} className={css.box} role="status">
      <p className={`${css.title} ${good ? css.good : css.bad}`}><Icon name={good ? "circle-check" : "circle-x"} /><b>{title}</b></p>
      {note && <p className={css.note}><Mixed text={note} /></p>}
      {say && <SpeakButton text={say} look="line" />}
      <Why html={why} />
    </div>
  );
}
