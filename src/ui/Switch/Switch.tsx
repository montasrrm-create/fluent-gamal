// An on/off setting: its label and hint, and the switch at the end.
import { Icon, type IconName } from "../Icon/Icon";
import css from "./Switch.module.css";

interface Props { icon: IconName; title: string; hint?: string | undefined; on: boolean; disabled?: boolean; onChange: (on: boolean) => void }

export function Switch({ icon, title, hint, on, disabled = false, onChange }: Props) {
  return (
    <label data-src={__FILE__} class={css.row}>
      <Icon name={icon} />
      <span class={css.text}><span>{title}</span>{hint && <span class={css.hint}>{hint}</span>}</span>
      <input class={css.input} type="checkbox" role="switch" aria-label={title} checked={on} disabled={disabled} onChange={e => onChange(e.currentTarget.checked)} />
    </label>
  );
}
