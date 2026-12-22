// A track's icon in its own colour (both come from the catalog; an unknown icon becomes a book).
import type { CSSProperties } from "react";
import type { Track } from "@schema/catalog";
import { Icon, isIconName } from "../Icon/Icon";
import css from "./TrackIcon.module.css";

export function TrackIcon({ track }: { track: Track | undefined }) {
  const icon = track?.icon ?? "";
  return (
    <span data-src={__FILE__} className={css.icon} style={track?.color ? ({ "--track": track.color } as CSSProperties) : undefined}>
      <Icon name={isIconName(icon) ? icon : "book-open"} />
    </span>
  );
}
