// 0–3 stars: how well a grammar unit is known.
import { Icon } from "../Icon/Icon";
import css from "./Stars.module.css";

export function Stars({ count, of = 3 }: { count: number; of?: number }) {
  return (
    <span data-src={__FILE__} className={css.stars} role="img" aria-label={`${count} من ${of} نجوم`}>
      {Array.from({ length: of }, (_, i) => <span key={i} className={i < count ? css.on : css.off}><Icon name="star" /></span>)}
    </span>
  );
}
