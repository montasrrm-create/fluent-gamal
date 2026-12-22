// One Lucide icon by name. The set is src/ui/Icon/paths.gen.ts (tools/gen-icons.mjs); an unknown name is a type error.
import { ICON_PATHS, type IconName } from "./paths.gen";
import css from "./Icon.module.css";

export type { IconName };

export function Icon({ name, label }: { name: IconName; label?: string }) {
  return (
    <svg
      data-src={__FILE__}
      className={css.icon}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : "true"}
      dangerouslySetInnerHTML={{ __html: ICON_PATHS[name] }}
    />
  );
}

export const isIconName = (n: string): n is IconName => n in ICON_PATHS;
