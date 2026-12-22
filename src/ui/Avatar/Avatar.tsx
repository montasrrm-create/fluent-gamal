// The learner's picture, their first letter, or a person icon for a guest.
import { Icon } from "../Icon/Icon";
import css from "./Avatar.module.css";

export function Avatar({ photo, name, big = false }: { photo?: string | undefined; name?: string | undefined; big?: boolean }) {
  return (
    <span data-src={__FILE__} className={`${css.avatar} ${big ? css.big : ""}`}>
      {photo ? <img src={photo} alt="" referrerPolicy="no-referrer" /> : name ? <span aria-hidden="true">{name.trim().charAt(0).toUpperCase()}</span> : <Icon name="user" />}
    </span>
  );
}
