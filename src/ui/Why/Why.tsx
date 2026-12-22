// «ليه؟»: why this is the answer. Shown after every question in the app, right or wrong, always in this box.
import { Icon } from "../Icon/Icon";
import { Rich } from "../Rich/Rich";
import css from "./Why.module.css";

export function Why({ html }: { html: string | undefined }) {
  if (!html) return null;
  return (
    <div data-src={__FILE__} class={css.why} role="status" data-why="">
      <span class={css.icon}><Icon name="lightbulb" /></span>
      <div class={css.body}><b class={css.head}>ليه؟</b><Rich html={html} /></div>
    </div>
  );
}
