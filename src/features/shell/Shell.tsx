// The frame of a browsing page: top bar, the page, tabs. Focus pages (a lesson, a round) do not use it.
import type { ComponentChildren } from "preact";
import type { Auth } from "@services/contracts";
import type { Progress } from "@services/progress/progress";
import { TabBar, type Tab } from "./TabBar";
import { TopBar } from "./TopBar";
import css from "./Shell.module.css";

interface Props { progress: Progress; auth: Auth; tab: Tab; children: ComponentChildren }

export function Shell({ progress, auth, tab, children }: Props) {
  return (
    <div data-src={__FILE__} class={css.shell}>
      <TopBar progress={progress} auth={auth} />
      {children}
      <TabBar progress={progress} tab={tab} />
    </div>
  );
}
