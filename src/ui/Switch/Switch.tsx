// An on/off setting: its label and hint, and the switch at the end.
import { Icon, type IconName } from "../Icon/Icon";
import css from "./Switch.module.css";

interface Props { icon: IconName; title: string; hint?: string | undefined; on: boolean; disabled?: boolean; onChange: (on: boolean) => void }

export function Switch({ icon, title, hint, on, disabled = false, onChange }: Props) {
  return (
    <label data-src={__FILE__} className={css.row}>
      <Icon name={icon} />
      <span className={css.text}><span>{title}</span>{hint && <span className={css.hint}>{hint}</span>}</span>
      <input className={css.input} type="checkbox" role="switch" aria-label={title} checked={on} disabled={disabled} onChange={e => onChange(e.currentTarget.checked)} />
    </label>
  );
}
