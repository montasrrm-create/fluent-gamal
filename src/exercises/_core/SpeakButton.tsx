// Speak an English text through the injected capabilities. Three looks, one behaviour:
//   icon    → a speaker icon only (next to a word)
//   button  → «اسمع» / «اسمع ببطء» with an icon
//   line    → the sentence itself is the button (a reference translation, a corrected sentence)
import { Button } from "@ui/Button/Button";
import { Icon } from "@ui/Icon/Icon";
import { useCapabilities } from "./capabilities";
import css from "./SpeakButton.module.css";

export const SLOW_RATE = 0.7;

interface Props {
  text: string;
  look?: "icon" | "button" | "line";
  slow?: boolean;
  /** exact rate when neither normal nor slow fits (a single word a bit slower: 0.85) */
  rate?: number;
  /** Arabic label: visible on "button", read by screen readers on the others */
  label?: string;
}

export function SpeakButton({ text, look = "icon", slow = false, rate, label }: Props) {
  const { speak } = useCapabilities();
  const r = rate ?? (slow ? SLOW_RATE : undefined);
  const say = () => void speak(text, r ? { rate: r } : undefined);
  const name = label ?? (slow ? "اسمع ببطء" : "اسمع");
  if (look === "line") {
    return (
      <button data-src={__FILE__} type="button" className={css.line} onClick={say} aria-label={`${name}: ${text}`}>
        <Icon name="volume-2" />
        <span lang="en" dir="ltr">{text}</span>
      </button>
    );
  }
  if (look === "button") return <Button icon={slow ? "snail" : "volume-2"} onClick={say}>{name}</Button>;
  return <Button icon="volume-2" label={name} onClick={say} />;
}
